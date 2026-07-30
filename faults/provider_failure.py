import asyncio
import random


class FaultInjector:
    """Simulates production failures, CUDA OOMs, network latency, and packet loss for resilience testing."""

    @staticmethod
    async def inject_network_delay(jitter_ms: float = 200.0) -> None:
        await asyncio.sleep(jitter_ms / 1000.0)

    @staticmethod
    def inject_provider_failure(failure_rate: float = 0.2) -> None:
        if random.random() < failure_rate:
            raise RuntimeError(
                "[FaultInjector] Primary Provider Timeout / Crash Simulated!"
            )

    @staticmethod
    def inject_gpu_oom(oom_rate: float = 0.1) -> None:
        if random.random() < oom_rate:
            raise MemoryError("[FaultInjector] CUDA Out of Memory Exception Simulated!")

    @staticmethod
    def should_drop_packet(drop_rate: float = 0.05) -> bool:
        return random.random() < drop_rate
