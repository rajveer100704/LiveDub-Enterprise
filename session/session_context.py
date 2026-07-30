import time
from dataclasses import dataclass
from typing import Any, Dict, Tuple

from language.language_pair import LanguagePair


@dataclass(frozen=True)
class SessionContext:
    """Immutable snapshot of session state passed into each task execution.

    Tasks consume this context to get language pairs, voice profiles, and pipeline strategies
    without modifying session state or hardcoding parameters.
    """

    session_id: str
    language_pair: LanguagePair
    target_langs: Tuple[str, ...]
    voice_profile: str
    session_mode: str
    pipeline_strategy: Dict[str, Any]
    provider_preference: str
    chunk_idx: int = 0
    timestamp: float = time.time()

    def is_multi_target(self) -> bool:
        """Returns True if multi-target fan-out is active."""
        return len(self.target_langs) > 1

    def to_dict(self) -> Dict[str, Any]:
        """Returns a serializable dictionary representation."""
        return {
            "session_id": self.session_id,
            "language_pair": {
                "source": self.language_pair.source,
                "target": self.language_pair.target,
                "direction": self.language_pair.direction,
                "source_name": self.language_pair.source_name,
                "target_name": self.language_pair.target_name,
            },
            "target_langs": list(self.target_langs),
            "voice_profile": self.voice_profile,
            "session_mode": self.session_mode,
            "pipeline_strategy": self.pipeline_strategy,
            "provider_preference": self.provider_preference,
            "chunk_idx": self.chunk_idx,
            "timestamp": self.timestamp,
        }
