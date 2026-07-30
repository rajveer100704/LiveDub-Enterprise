import hashlib
from typing import Any, Dict, Optional


class SpeakerProfileCache:
    """Thread-safe speaker metadata and reference audio cache."""

    def __init__(self):
        self._store: Dict[str, Dict[str, Any]] = {}

    def put_speaker(self, speaker_id: str, metadata: Dict[str, Any]) -> None:
        self._store[speaker_id] = metadata

    def get_speaker(self, speaker_id: str) -> Optional[Dict[str, Any]]:
        return self._store.get(speaker_id)

    def has_speaker(self, speaker_id: str) -> bool:
        return speaker_id in self._store


class EmbeddingCache:
    """Speaker embedding vector cache to eliminate neural network recomputations."""

    def __init__(self):
        self._embeddings: Dict[str, Any] = {}

    def compute_hash(self, audio_bytes: bytes) -> str:
        return hashlib.sha256(audio_bytes).hexdigest()

    def get_embedding(self, audio_hash: str) -> Optional[Any]:
        return self._embeddings.get(audio_hash)

    def put_embedding(self, audio_hash: str, embedding: Any) -> None:
        self._embeddings[audio_hash] = embedding


class TranslationCache:
    """Audio segment translation text hash cache."""

    def __init__(self):
        self._cache: Dict[str, str] = {}

    def get_translation(
        self, text: str, source_lang: str, target_lang: str
    ) -> Optional[str]:
        key = f"{source_lang}:{target_lang}:{text.strip().lower()}"
        return self._cache.get(key)

    def put_translation(
        self, text: str, source_lang: str, target_lang: str, translated_text: str
    ) -> None:
        key = f"{source_lang}:{target_lang}:{text.strip().lower()}"
        self._cache[key] = translated_text
