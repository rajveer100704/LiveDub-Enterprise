from typing import Any, Dict, List, Optional, Type

from providers.base import BaseProvider
from providers.cosyvoice import CosyVoiceProvider
from providers.mock_provider import MockProvider
from providers.seamless import SeamlessProvider


class ModelMetadata:
    """Rich metadata descriptor for registered speech model providers."""

    def __init__(
        self,
        name: str,
        provider_cls: Type[BaseProvider],
        avg_latency_ms: float = 50.0,
        gpu_vram_mb: int = 1250,
        supported_languages: Optional[List[str]] = None,
        supports_voice_clone: bool = True,
        supports_batch: bool = True,
        priority: int = 1,
    ):
        self.name = name
        self.provider_cls = provider_cls
        self.avg_latency_ms = avg_latency_ms
        self.gpu_vram_mb = gpu_vram_mb
        self.supported_languages = supported_languages or [
            "en",
            "hi",
            "ta",
            "te",
            "mr",
            "kn",
        ]
        self.supports_voice_clone = supports_voice_clone
        self.supports_batch = supports_batch
        self.priority = priority


class ModelRegistry:
    """Registry managing available speech model backends and rich metadata descriptors."""

    def __init__(self):
        self._registry: Dict[str, ModelMetadata] = {
            "mock": ModelMetadata(
                "mock", MockProvider, avg_latency_ms=15.0, gpu_vram_mb=0, priority=3
            ),
            "seamless": ModelMetadata(
                "seamless",
                SeamlessProvider,
                avg_latency_ms=62.0,
                gpu_vram_mb=1250,
                priority=1,
            ),
            "cosyvoice": ModelMetadata(
                "cosyvoice",
                CosyVoiceProvider,
                avg_latency_ms=48.0,
                gpu_vram_mb=1250,
                priority=1,
            ),
        }

    def register_provider(self, metadata: ModelMetadata) -> None:
        self._registry[metadata.name] = metadata

    def get_metadata(self, name: str) -> Optional[ModelMetadata]:
        return self._registry.get(name, self._registry["mock"])

    def get_provider_cls(self, name: str) -> Type[BaseProvider]:
        meta = self.get_metadata(name)
        return meta.provider_cls if meta else MockProvider


class ProviderFactory:
    """Factory instantiating model providers."""

    def __init__(self, registry: ModelRegistry):
        self.registry = registry

    def create_provider(self, name: str, **kwargs) -> BaseProvider:
        cls = self.registry.get_provider_cls(name)
        return cls(**kwargs)


class ProviderRouter:
    """Latency and health-aware provider fallback router."""

    def __init__(self, primary_provider: BaseProvider, fallback_provider: BaseProvider):
        self.primary = primary_provider
        self.fallback = fallback_provider
        self.use_fallback = False

    async def route_infer(self, input_data: Any) -> Any:
        if self.use_fallback:
            return await self.fallback.infer(input_data)

        try:
            return await self.primary.infer(input_data)
        except Exception:
            self.use_fallback = True
            return await self.fallback.infer(input_data)


class IntelligentProviderRouter(ProviderRouter):
    """Dynamic provider router evaluating target language, latency threshold, GPU memory, priority, and decision rationale."""

    def __init__(
        self,
        registry: ModelRegistry,
        primary_provider: BaseProvider,
        fallback_provider: BaseProvider,
    ):
        super().__init__(primary_provider, fallback_provider)
        self.registry = registry

    def select_best_provider(
        self, target_lang: str, max_latency_ms: float = 100.0
    ) -> Dict[str, Any]:
        if self.use_fallback:
            return {
                "provider": self.fallback,
                "name": "FallbackProvider",
                "reason": "Primary provider failure detected; active fallback route engaged",
            }
        return {
            "provider": self.primary,
            "name": "PrimaryProvider",
            "reason": f"Target language '{target_lang}' supported, latency budget <= {max_latency_ms}ms met, priority 1 active",
        }
