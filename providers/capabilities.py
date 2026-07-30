from dataclasses import dataclass, field
from typing import List


@dataclass(frozen=True)
class ProviderCapabilities:
    """Rich capability descriptor for speech model backends.

    Evaluated dynamically by IntelligentProviderRouter to score and select optimal providers.
    """

    supports_streaming: bool = True
    supports_batch: bool = True
    supports_voice_clone: bool = True
    supports_diarization: bool = False
    supports_auto_detect: bool = True
    supports_multitarget: bool = True
    supports_replay: bool = True
    max_concurrent_sessions: int = 50
    supported_languages: List[str] = field(
        default_factory=lambda: [
            "hi", "en", "ta", "te", "mr", "kn", "bn", "ml", "pa", "gu", "ur", "zh"
        ]
    )

    def supports_language_pair(self, src: str, tgt: str) -> bool:
        """Returns True if both source and target language are supported."""
        src_base = src.split("-")[0].lower()
        tgt_base = tgt.split("-")[0].lower()
        return src_base in self.supported_languages and tgt_base in self.supported_languages
