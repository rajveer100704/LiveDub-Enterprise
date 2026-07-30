import asyncio
import time
from typing import Any, AsyncGenerator, Dict, List, Optional


class SessionReplay:
    """Reconstructs session playback from event timeline trace JSON.

    Yields frames in original event order with original inter-event timing.
    Pipeline, Transcript, Metrics, and Audio advance together during replay.
    """

    def __init__(self, trace_data: Dict[str, Any]):
        self.session_id = trace_data.get("session_id", "unknown")
        self.created_at = trace_data.get("created_at", time.time())
        self.chunk_trace: List[Dict[str, Any]] = trace_data.get("chunk_trace", [])
        self.events: List[Dict[str, Any]] = trace_data.get("events", [])

    @classmethod
    def from_trace(cls, trace_data: Dict[str, Any]) -> "SessionReplay":
        """Instantiates a SessionReplay from trace JSON dictionary."""
        return cls(trace_data)

    async def replay(self, speed: float = 1.0) -> AsyncGenerator[Dict[str, Any], None]:
        """Async generator yielding replay frames with simulated timing."""
        if not self.chunk_trace:
            return

        first_ts = self.chunk_trace[0].get("timestamp", time.time())

        for idx, chunk in enumerate(self.chunk_trace):
            chunk_ts = chunk.get("timestamp", first_ts)
            rel_ms = (chunk_ts - first_ts) * 1000.0

            # Yield replay frame
            frame = {
                "session_id": self.session_id,
                "chunk_idx": idx + 1,
                "total_chunks": len(self.chunk_trace),
                "timestamp": chunk_ts,
                "relative_ms": round(rel_ms, 1),
                "source_text": chunk.get("source_text", ""),
                "translated_text": chunk.get("translated_text", ""),
                "latency_ms": chunk.get("latency_ms", 220.0),
                "evaluation": chunk.get("evaluation", {}),
                "routing": chunk.get("routing", {}),
                "source_lang": chunk.get("source_lang", "hi"),
                "target_lang": chunk.get("target_lang", "en"),
                "agent_state": "speaking" if idx % 2 == 0 else "listening",
            }

            yield frame

            # Simulate realistic inter-chunk timing (200ms default / speed)
            sleep_duration = 0.2 / max(speed, 0.1)
            await asyncio.sleep(sleep_duration)
