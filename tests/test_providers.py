import pytest

from providers import CosyVoiceProvider, MockProvider, SeamlessProvider


@pytest.mark.asyncio
async def test_mock_provider_lifecycle():
    prov = MockProvider()
    await prov.initialize()
    health = await prov.health()
    assert health["status"] == "healthy"
    await prov.shutdown()
    health_after = await prov.health()
    assert health_after["status"] == "initializing"


@pytest.mark.asyncio
async def test_mock_provider_infer():
    prov = MockProvider()
    await prov.initialize()
    res = await prov.infer({"text": "Hello", "target_lang": "hi"})
    assert "Translated" in res.get("translated_text", res.get("text", "")) or len(res.get("translated_text", "")) > 0
    await prov.shutdown()


@pytest.mark.asyncio
async def test_mock_provider_stream():
    prov = MockProvider()
    await prov.initialize()

    async def mock_chunks():
        yield b"\x00\x01" * 100
        yield b"\x00\x02" * 100

    out_chunks = []
    async for out in prov.stream(mock_chunks()):
        out_chunks.append(out)
    assert len(out_chunks) == 2


@pytest.mark.asyncio
async def test_seamless_provider_lifecycle():
    prov = SeamlessProvider()
    await prov.initialize()
    res = await prov.infer({"text": "Test Seamless", "target_lang": "eng"})
    assert "Seamless" in res["translated_text"]
    health = await prov.health()
    assert health["status"] == "healthy"


@pytest.mark.asyncio
async def test_cosyvoice_provider_infer():
    prov = CosyVoiceProvider()
    await prov.initialize()
    res = await prov.infer({"text": "Voice Clone", "prompt_speech": b"audio"})
    assert res["speaker_similarity"] == 0.94
    assert res["sample_rate"] == 24000


@pytest.mark.asyncio
async def test_provider_warmup():
    prov = MockProvider()
    await prov.initialize()
    await prov.warmup()
    assert prov.is_ready is True


@pytest.mark.asyncio
async def test_seamless_provider_stream():
    prov = SeamlessProvider()
    await prov.initialize()

    async def dummy_gen():
        yield b"\x00\x01" * 50

    output = [c async for c in prov.stream(dummy_gen())]
    assert len(output) == 1


@pytest.mark.asyncio
async def test_cosyvoice_health_check():
    prov = CosyVoiceProvider()
    await prov.initialize()
    h = await prov.health()
    assert h["provider"] == "CosyVoiceProvider"
