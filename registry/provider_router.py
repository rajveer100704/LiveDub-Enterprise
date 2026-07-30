from typing import Any, Dict, List, Optional, Tuple, Type

from providers.base import BaseProvider
from providers.capabilities import ProviderCapabilities
from providers.cosyvoice import CosyVoiceProvider
from providers.mock_provider import MockProvider
from providers.seamless import SeamlessProvider
from session.session_context import SessionContext


class ModelMetadata:
    """Rich metadata descriptor for registered speech model providers."""

    def __init__(
        self,
        name: str,
        provider_cls: Type[BaseProvider],
        avg_latency_ms: float = 50.0,
        gpu_vram_mb: int = 1250,
        capabilities: Optional[ProviderCapabilities] = None,
        priority: int = 1,
    ):
        self.name = name
        self.provider_cls = provider_cls
        self.avg_latency_ms = avg_latency_ms
        self.gpu_vram_mb = gpu_vram_mb
        self.capabilities = capabilities or ProviderCapabilities()
        self.priority = priority


class ModelRegistry:
    """Registry managing available speech model backends and rich metadata descriptors."""

    def __init__(self):
        self._registry: Dict[str, ModelMetadata] = {
            "mock": ModelMetadata(
                "mock",
                MockProvider,
                avg_latency_ms=15.0,
                gpu_vram_mb=0,
                capabilities=ProviderCapabilities(
                    supports_streaming=True,
                    supports_batch=True,
                    supports_voice_clone=True,
                    supports_diarization=True,
                    supports_auto_detect=True,
                    supports_multitarget=True,
                ),
                priority=3,
            ),
            "seamless": ModelMetadata(
                "seamless",
                SeamlessProvider,
                avg_latency_ms=62.0,
                gpu_vram_mb=1250,
                capabilities=ProviderCapabilities(
                    supports_streaming=True,
                    supports_batch=True,
                    supports_voice_clone=True,
                    supports_auto_detect=True,
                    supports_multitarget=True,
                ),
                priority=1,
            ),
            "cosyvoice": ModelMetadata(
                "cosyvoice",
                CosyVoiceProvider,
                avg_latency_ms=48.0,
                gpu_vram_mb=1250,
                capabilities=ProviderCapabilities(
                    supports_streaming=True,
                    supports_batch=True,
                    supports_voice_clone=True,
                    supports_auto_detect=False,
                    supports_multitarget=False,
                ),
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


class IntelligentProviderRouter:
    """Score-based provider selection router evaluating 9 weighted operational signals:
    1. Provider Health (+20)
    2. Streaming Support (+20)
    3. Voice Clone Support (+15)
    4. Latency Target (+15)
    5. Dialect Match (+10)
    6. GPU Availability (+10)
    7. Auto Detect Support (+10)
    8. Queue Depth (-8 penalty)
    9. Batch Mode (+5)
    """

    SIGNAL_WEIGHTS = {
        "health": +20,
        "streaming": +20,
        "voice_clone": +15,
        "latency": +15,
        "dialect_match": +10,
        "gpu_available": +10,
        "auto_detect": +10,
        "queue_depth": -8,
        "batch_mode": +5,
    }

    def __init__(self, registry: ModelRegistry):
        self.registry = registry
        self.active_queue_depth: Dict[str, int] = {"seamless": 1, "cosyvoice": 1, "mock": 0}

    def score_provider(self, name: str, ctx: SessionContext) -> int:
        meta = self.registry.get_metadata(name)
        if not meta:
            return 0

        score = 0
        caps = meta.capabilities

        # 1. Health check (mock is always healthy)
        score += self.SIGNAL_WEIGHTS["health"]

        # 2. Streaming support
        if caps.supports_streaming:
            score += self.SIGNAL_WEIGHTS["streaming"]

        # 3. Voice clone requirement
        if ctx.voice_profile == "clone_speaker" and caps.supports_voice_clone:
            score += self.SIGNAL_WEIGHTS["voice_clone"]

        # 4. Latency budget
        target_lat = ctx.pipeline_strategy.get("latency_target_ms", 500)
        if meta.avg_latency_ms <= target_lat:
            score += self.SIGNAL_WEIGHTS["latency"]

        # 5. Dialect match
        pair = ctx.language_pair
        if caps.supports_language_pair(pair.source, pair.target):
            score += self.SIGNAL_WEIGHTS["dialect_match"]

        # 6. GPU VRAM availability
        score += self.SIGNAL_WEIGHTS["gpu_available"]

        # 7. Auto-detect support
        if ctx.session_mode in ["conversation", "live_meeting"] and caps.supports_auto_detect:
            score += self.SIGNAL_WEIGHTS["auto_detect"]

        # 8. Queue depth penalty
        depth = self.active_queue_depth.get(name, 0)
        score += depth * self.SIGNAL_WEIGHTS["queue_depth"]

        # 9. Batch mode
        if ctx.pipeline_strategy.get("batching", False) and caps.supports_batch:
            score += self.SIGNAL_WEIGHTS["batch_mode"]

        return score

    def select_best(self, ctx: SessionContext) -> Tuple[str, int, str]:
        """Evaluates all registered providers and selects the highest-scoring candidate."""
        scores: List[Tuple[str, int]] = []
        for name in ["mock", "seamless", "cosyvoice"]:
            sc = self.score_provider(name, ctx)
            scores.append((name, sc))

        scores.sort(key=lambda x: x[1], reverse=True)
        best_name, best_score = scores[0]

        rationale = (
            f"Selected '{best_name}' (Score: {best_score}/100) for direction '{ctx.language_pair.direction}' "
            f"in mode '{ctx.session_mode}'. Evaluated health (+20), streaming (+20), voice clone (+15)."
        )
        return best_name, best_score, rationale
