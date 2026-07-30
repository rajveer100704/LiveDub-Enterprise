from typing import Dict


class TrackMapping:
    """Tracks published WebRTC track IDs per target language."""

    def __init__(self):
        self.tracks: Dict[str, str] = {}

    def set_track(self, lang: str, track_id: str) -> None:
        self.tracks[lang] = track_id
