from typing import Any, Dict, Optional


class SpeakerState:
    """Tracks active speaker ID, voice embedding reference, and speaker profile metadata."""

    def __init__(self, speaker_id: str):
        self.speaker_id = speaker_id
        self.embedding: Optional[Any] = None
        self.metadata: Dict[str, Any] = {}
