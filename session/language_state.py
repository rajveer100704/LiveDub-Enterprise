from typing import List, Optional


class LanguageState:
    """Tracks active source language and target language fan-out preferences."""

    def __init__(
        self, source_lang: str = "hi", target_langs: Optional[List[str]] = None
    ):
        self.source_lang = source_lang
        self.target_langs = target_langs or ["en"]
