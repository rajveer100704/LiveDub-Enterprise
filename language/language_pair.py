from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class LanguagePair:
    """Immutable representation of a source-to-target language pair with BCP-47 tags, direction, and script info."""

    source: str  # e.g., "hi-IN" or "hi"
    target: str  # e.g., "en-US" or "en"
    direction: str  # e.g., "hi->en"
    locale: str  # e.g., "hi_IN"
    script: str  # e.g., "Devanagari->Latin"
    source_name: Optional[str] = "Hindi"
    target_name: Optional[str] = "English"

    def is_identity(self) -> bool:
        """Returns True if source and target share the same base language code (no translation needed)."""
        src_base = self.source.split("-")[0].lower()
        tgt_base = self.target.split("-")[0].lower()
        return src_base == tgt_base
