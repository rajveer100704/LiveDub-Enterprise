import pytest

from providers import MockProvider
from registry import (
    IntelligentProviderRouter,
    ModelMetadata,
    ModelRegistry,
    ProviderFactory,
    ProviderRouter,
)


def test_model_registry_defaults():
    reg = ModelRegistry()
    meta = reg.get_metadata("mock")
    assert meta is not None
    assert meta.name == "mock"
    assert meta.gpu_vram_mb == 0


def test_provider_factory_create():
    reg = ModelRegistry()
    factory = ProviderFactory(reg)
    prov = factory.create_provider("mock")
    assert prov is not None


@pytest.mark.asyncio
async def test_provider_router_primary():
    p1 = MockProvider("Primary")
    p2 = MockProvider("Fallback")
    await p1.initialize()
    await p2.initialize()

    router = ProviderRouter(p1, p2)
    res = await router.route_infer({"text": "Hello"})
    assert len(res.get("translated_text", res.get("text", ""))) > 0


@pytest.mark.asyncio
async def test_provider_router_fallback_switch():
    p1 = MockProvider("Primary")
    p2 = MockProvider("Fallback")
    await p1.initialize()
    await p2.initialize()

    router = ProviderRouter(p1, p2)
    router.use_fallback = True
    res = await router.route_infer({"text": "Fallback Test"})
    assert len(res.get("translated_text", res.get("text", ""))) > 0


def test_intelligent_router_select():
    reg = ModelRegistry()
    p1 = MockProvider("Primary")
    p2 = MockProvider("Fallback")
    ir = IntelligentProviderRouter(reg, p1, p2)
    res = ir.select_best_provider("hi")
    assert res["provider"] == p1
    assert "reason" in res


def test_model_metadata_custom():
    meta = ModelMetadata("custom", MockProvider, avg_latency_ms=10.0, gpu_vram_mb=0)
    assert meta.avg_latency_ms == 10.0
