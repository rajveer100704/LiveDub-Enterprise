import time
from typing import Any, Dict, Optional, Tuple

from events.event_bus import EventBus
from events.events import (
    AudioReceived,
    PlaybackFinished,
    PlaybackStarted,
    SpeechDetected,
    TranscriptReady,
    TranslationReady,
    VoiceReady,
)
from language.language_manager import LanguageManager
from providers.base import BaseProvider
from registry.provider_router import IntelligentProviderRouter, ModelRegistry
from session.session_context import SessionContext
from tasks import EvaluationTask, RouterTask, TranslationTask, VoiceCloneTask


class SupervisorAgent:
    """Single long-lived Supervisor Agent orchestrating LiveKit room sessions and delegating to Tasks via SessionContext & EventBus."""

    def __init__(
        self,
        translation_provider: BaseProvider,
        tts_provider: BaseProvider,
        language_manager: Optional[LanguageManager] = None,
        event_bus: Optional[EventBus] = None,
    ):
        self.language_manager = language_manager or LanguageManager()
        self.event_bus = event_bus or EventBus()
        self.registry = ModelRegistry()
        self.router = IntelligentProviderRouter(self.registry)

        self.translation_task = TranslationTask(translation_provider)
        self.voice_clone_task = VoiceCloneTask(tts_provider)
        self.evaluation_task = EvaluationTask()
        self.router_task = RouterTask()

    def create_session_context(self, session_id: str = "default_session", chunk_idx: int = 0) -> SessionContext:
        """Constructs an immutable SessionContext snapshot from LanguageManager state."""
        pair = self.language_manager.current_pair()
        return SessionContext(
            session_id=session_id,
            language_pair=pair,
            target_langs=tuple(self.language_manager.target_langs),
            voice_profile=self.language_manager.voice_profile,
            session_mode=self.language_manager.session_mode,
            pipeline_strategy=self.language_manager.get_pipeline_strategy(),
            provider_preference=self.language_manager.current_provider_preference,
            chunk_idx=chunk_idx,
            timestamp=time.time(),
        )

    async def process_audio_frame(
        self,
        pcm_chunk: bytes,
        session_id: str = "default_session",
        chunk_idx: int = 0,
        source_lang: Optional[str] = None,
        target_lang: Optional[str] = None,
    ) -> Dict[str, Any]:
        start_time = time.time()

        # Update language manager if explicit query parameters passed
        if source_lang or target_lang:
            self.language_manager.update(
                source=source_lang,
                targets=[target_lang] if target_lang else None,
                reason="api_query_param",
            )

        # 1. Build immutable SessionContext snapshot
        ctx = self.create_session_context(session_id=session_id, chunk_idx=chunk_idx)

        # Publish AudioReceived & SpeechDetected events
        await self.event_bus.publish(AudioReceived(session_id=session_id, chunk=pcm_chunk, chunk_idx=chunk_idx))
        await self.event_bus.publish(SpeechDetected(session_id=session_id, chunk=pcm_chunk, chunk_idx=chunk_idx))

        # 2. Select provider via score-based IntelligentProviderRouter
        best_provider, score, rationale = self.router.select_best(ctx)

        # 3. Execute Translation Task
        trans_res = await self.translation_task.execute(pcm_chunk, ctx)
        await self.event_bus.publish(
            TranscriptReady(
                session_id=session_id,
                chunk_idx=chunk_idx,
                source_text=trans_res["source_text"],
                detected_lang=trans_res.get("detected_lang", ctx.language_pair.source),
            )
        )
        await self.event_bus.publish(
            TranslationReady(
                session_id=session_id,
                chunk_idx=chunk_idx,
                source_text=trans_res["source_text"],
                translated_text=trans_res["translated_text"],
                source_lang=ctx.language_pair.source,
                target_lang=ctx.language_pair.target,
            )
        )

        # 4. Execute Voice Clone Task
        voice_res = await self.voice_clone_task.execute(trans_res["translated_text"], pcm_chunk, ctx)
        await self.event_bus.publish(
            VoiceReady(
                session_id=session_id,
                chunk_idx=chunk_idx,
                cloned_audio_bytes=voice_res["cloned_audio_bytes"],
                voice_profile=ctx.voice_profile,
            )
        )

        end_time = time.time()
        latency_ms = (end_time - start_time) * 1000.0

        # 5. Execute Evaluation Task
        eval_res = await self.evaluation_task.execute(
            reference_text=trans_res["source_text"],
            hypothesis_text=trans_res["translated_text"],
            latency_ms=latency_ms,
        )

        # 6. Execute Router Task (Multi-target fan-out)
        router_res = await self.router_task.execute(
            {ctx.language_pair.target: voice_res["cloned_audio_bytes"]}
        )

        await self.event_bus.publish(PlaybackStarted(session_id=session_id, chunk_idx=chunk_idx, target_lang=ctx.language_pair.target, latency_ms=latency_ms))
        await self.event_bus.publish(PlaybackFinished(session_id=session_id, chunk_idx=chunk_idx, target_lang=ctx.language_pair.target, duration_ms=200.0, total_e2e_latency_ms=latency_ms, evaluation_metrics=eval_res))

        return {
            "session_id": session_id,
            "chunk_idx": chunk_idx,
            "source_text": trans_res["source_text"],
            "translated_text": trans_res["translated_text"],
            "cloned_audio_bytes": voice_res["cloned_audio_bytes"],
            "evaluation": eval_res,
            "routing": router_res,
            "latency_ms": latency_ms,
            "provider": best_provider,
            "provider_score": score,
            "provider_rationale": rationale,
            "language_pair": {
                "source": ctx.language_pair.source,
                "target": ctx.language_pair.target,
                "direction": ctx.language_pair.direction,
                "source_name": ctx.language_pair.source_name,
                "target_name": ctx.language_pair.target_name,
            },
            "session_mode": ctx.session_mode,
            "voice_profile": ctx.voice_profile,
        }
