from abc import ABC, abstractmethod
from typing import Any, AsyncGenerator, Dict


class BaseProvider(ABC):
    """Standardized abstract interface for speech & translation model backends."""

    @abstractmethod
    async def initialize(self) -> None:
        """Loads model weights into memory/CUDA."""
        pass

    @abstractmethod
    async def infer(self, input_data: Any) -> Any:
        """Executes one-shot inference."""
        pass

    @abstractmethod
    async def stream(
        self, chunk_generator: AsyncGenerator[bytes, None]
    ) -> AsyncGenerator[bytes, None]:
        """Processes streaming input bytes and yields output audio or text frames."""
        pass

    @abstractmethod
    async def warmup(self) -> None:
        """Executes a dry-run inference pass to prime CUDA caches."""
        pass

    @abstractmethod
    async def shutdown(self) -> None:
        """Frees model resources and clears VRAM."""
        pass

    @abstractmethod
    async def health(self) -> Dict[str, Any]:
        """Returns provider status, health metrics, and hardware state."""
        pass
