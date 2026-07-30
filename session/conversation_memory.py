from typing import Any, Dict, List


class ConversationMemory:
    """Ephemeral transcript memory store."""

    def __init__(self, max_turns: int = 50):
        self.max_turns = max_turns
        self.history: List[Dict[str, Any]] = []

    def add_turn(
        self,
        speaker_id: str,
        orig_text: str,
        trans_text: str,
        source_lang: str,
        target_lang: str,
    ) -> None:
        self.history.append(
            {
                "speaker_id": speaker_id,
                "orig_text": orig_text,
                "trans_text": trans_text,
                "source_lang": source_lang,
                "target_lang": target_lang,
            }
        )
        if len(self.history) > self.max_turns:
            self.history.pop(0)
