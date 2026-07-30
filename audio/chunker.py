from typing import List


class AudioChunker:
    """Slices raw PCM audio bytes into target duration chunks."""

    def __init__(
        self, sample_rate: int = 16000, bytes_per_sample: int = 2, chunk_ms: int = 200
    ):
        self.sample_rate = sample_rate
        self.bytes_per_sample = bytes_per_sample
        self.chunk_ms = chunk_ms
        self.chunk_bytes = int(sample_rate * (chunk_ms / 1000.0) * bytes_per_sample)

    def slice_chunks(self, pcm_bytes: bytes) -> List[bytes]:
        chunks = []
        offset = 0
        while offset + self.chunk_bytes <= len(pcm_bytes):
            chunks.append(pcm_bytes[offset : offset + self.chunk_bytes])
            offset += self.chunk_bytes
        return chunks
