import json
import os
from typing import Literal, cast

from fastapi import FastAPI, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, PlainTextResponse, StreamingResponse

from agents.supervisor import SupervisorAgent
from providers.mock_provider import MockProvider
from services.evaluation_harness import EvaluationHarness
from services.media_processor import MediaProcessor
from session.session_manager import SessionManager
from session.session_replay import SessionReplay

app = FastAPI(
    title="LiveDub Enterprise API",
    description="Production-grade Multilingual Real-Time Speech Translation & Voice Cloning Control Plane",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

mock_prov = MockProvider()
supervisor = SupervisorAgent(mock_prov, mock_prov)
media_proc = MediaProcessor()
eval_harness = EvaluationHarness()
session_manager = SessionManager()

CONFIG_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "config", "supported_languages.json")


@app.on_event("startup")
async def startup_event():
    await mock_prov.initialize()


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "LiveDub Enterprise Gateway",
        "version": "2.0.0",
        "providers": await mock_prov.health(),
        "active_sessions": len(session_manager.sessions),
    }


@app.get("/languages")
async def get_supported_languages():
    """Returns single-source-of-truth supported languages, session modes, voice profiles, and feature flags."""
    if os.path.exists(CONFIG_PATH):
        with open(CONFIG_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return supervisor.language_manager.config


@app.post("/dub")
async def create_dubbing_job(file_path: str, target_lang: str = "en"):
    return await media_proc.process_video_dubbing(file_path, target_lang)


@app.post("/evaluate")
async def evaluate_quality(ref_text: str, hyp_text: str, latency_ms: float = 450.0):
    return eval_harness.evaluate_pipeline(ref_text, hyp_text, latency_ms)


@app.get("/session/{session_id}/status")
async def get_session_status(session_id: str):
    """Returns live session status summary."""
    sess = session_manager.get_session(session_id)
    if not sess:
        # Return fallback active state if session is in-flight via WS
        return {
            "session_id": session_id,
            "status": "active",
            "language_state": supervisor.language_manager.to_dict(),
        }
    return sess.to_session_json()


@app.get("/session/{session_id}/export")
async def export_session(
    session_id: str,
    format: str = Query("json", regex="^(json|md|metrics|trace)$"),
):
    """Exports session artifacts in specified format: json | md | metrics | trace."""
    sess = session_manager.get_or_create_session(session_id)

    if format == "md":
        return PlainTextResponse(sess.to_transcript_md(), media_type="text/markdown")
    elif format == "metrics":
        return JSONResponse(sess.to_metrics_json())
    elif format == "trace":
        return JSONResponse(sess.to_trace_json())
    else:
        return JSONResponse(sess.to_session_json())


@app.get("/session/{session_id}/replay")
async def replay_session_sse(session_id: str, speed: float = 1.0):
    """Server-Sent Events (SSE) stream replaying the session event timeline synchronized."""
    sess = session_manager.get_or_create_session(session_id)
    trace = sess.to_trace_json()
    replay_engine = SessionReplay.from_trace(trace)

    async def event_generator():
        async for frame in replay_engine.replay(speed=speed):
            yield f"data: {json.dumps(frame)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@app.websocket("/ws/live")
async def live_stream_ws(
    websocket: WebSocket,
    src: str = "hi",
    tgt: str = "en",
    mode: str = "conversation",
    session_id: str = "default_session",
):
    """Production LiveKit Agent Stream WebSocket endpoint.

    Supports:
    - Raw PCM bytes streaming (16kHz mono int16-le)
    - JSON control frames:
        {"type": "language_update", "source": "auto", "targets": ["en","ta"], "voice": "clone_speaker", "reason": "user"}
        {"type": "session_mode", "mode": "conference"}
        {"type": "ping"}
    """
    await websocket.accept()

    # Get or create session state in SessionManager
    session = session_manager.get_or_create_session(session_id)
    session.language_manager.update(source=src, targets=[tgt], reason="ws_connect")
    session.language_manager.set_session_mode(mode)

    chunk_count = 0

    try:
        while True:
            message = await websocket.receive()

            # Handle Binary PCM Audio Frame
            if "bytes" in message and message["bytes"]:
                data = message["bytes"]
                chunk_count += 1

                result = await supervisor.process_audio_frame(
                    data, session_id=session_id, chunk_idx=chunk_count
                )

                # Record chunk trace in session manager
                session.record_chunk_trace(result)

                # Prepare JSON-serializable dictionary
                response_data = dict(result)
                if isinstance(response_data.get("cloned_audio_bytes"), bytes):
                    response_data["cloned_audio_bytes"] = response_data["cloned_audio_bytes"].hex()

                await websocket.send_json(response_data)

            # Handle JSON Control Frame
            elif "text" in message and message["text"]:
                try:
                    payload = json.loads(message["text"])
                    msg_type = payload.get("type")

                    if msg_type == "language_update":
                        src_lang = payload.get("source")
                        tgt_langs = payload.get("targets", [payload.get("target", "en")])
                        src_mode_str = "auto" if src_lang in [None, "auto"] else "manual"
                        src_mode = cast(Literal["auto", "manual"], src_mode_str)
                        voice = payload.get("voice")
                        reason = payload.get("reason", "user_request")

                        session.language_manager.update(
                            source=src_lang if src_mode == "manual" else None,
                            source_mode=src_mode,
                            targets=tgt_langs,
                            voice=voice,
                            reason=reason,
                        )
                        supervisor.language_manager.update(
                            source=src_lang if src_mode == "manual" else None,
                            source_mode=src_mode,
                            targets=tgt_langs,
                            voice=voice,
                            reason=reason,
                        )

                        await websocket.send_json({
                            "type": "control_ack",
                            "status": "updated",
                            "language_state": session.language_manager.to_dict(),
                        })

                    elif msg_type == "session_mode":
                        new_mode = payload.get("mode", "conversation")
                        strategy = session.language_manager.set_session_mode(new_mode)
                        supervisor.language_manager.set_session_mode(new_mode)

                        await websocket.send_json({
                            "type": "control_ack",
                            "status": "mode_updated",
                            "session_mode": new_mode,
                            "pipeline_strategy": strategy,
                        })

                    elif msg_type == "ping":
                        await websocket.send_json({"type": "pong"})

                except json.JSONDecodeError:
                    pass

    except WebSocketDisconnect:
        pass
