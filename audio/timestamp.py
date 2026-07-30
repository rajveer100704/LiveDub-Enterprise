import time
from typing import Any, Dict


class AudioTimestampTracker:
    """Tracks audio frame sequence numbers, arrival timestamps, and emission timestamps for latency profiling."""

    def __init__(self):
        self.sequence_id = 0

    def stamp_incoming(self, payload_bytes: bytes) -> Dict[str, Any]:
        self.sequence_id += 1
        return {
            "sequence_id": self.sequence_id,
            "arrival_time_ms": time.time() * 1000.0,
            "size_bytes": len(payload_bytes),
        }

    def stamp_outgoing(self, metadata: Dict[str, Any]) -> Dict[str, Any]:
        now_ms = time.time() * 1000.0
        arrival_ms = metadata.get("arrival_time_ms", now_ms)
        latency_ms = now_ms - arrival_ms
        metadata["emission_time_ms"] = now_ms
        metadata["latency_ms"] = latency_ms
        return metadata
