import asyncio


class AudioRingBuffer:
    """Thread-safe ring buffer for streaming PCM audio chunks."""

    def __init__(self, capacity_bytes: int = 1024 * 1024):
        self.capacity = capacity_bytes
        self.buffer = bytearray()
        self._lock = asyncio.Lock()

    async def write(self, data: bytes) -> None:
        """Appends raw PCM audio bytes to the buffer."""
        async with self._lock:
            self.buffer.extend(data)
            if len(self.buffer) > self.capacity:
                # Discard oldest bytes if exceeding capacity
                overflow = len(self.buffer) - self.capacity
                self.buffer = self.buffer[overflow:]

    async def read(self, num_bytes: int) -> bytes:
        """Reads and pops up to num_bytes from the buffer."""
        async with self._lock:
            if not self.buffer:
                return b""
            chunk = bytes(self.buffer[:num_bytes])
            self.buffer = self.buffer[num_bytes:]
            return chunk

    async def clear(self) -> None:
        """Clears the ring buffer."""
        async with self._lock:
            self.buffer.clear()

    async def size(self) -> int:
        """Returns current buffer byte size."""
        async with self._lock:
            return len(self.buffer)
