import pytest

from providers import MockProvider
from tasks import EvaluationTask, RouterTask, TranslationTask, VoiceCloneTask


@pytest.mark.asyncio
async def test_translation_task_execution():
    prov = MockProvider()
    await prov.initialize()
    task = TranslationTask(prov)
    res = await task.execute(b"\x00\x01" * 100, source_lang="hi", target_lang="en")
    assert "source_text" in res
    assert "translated_text" in res


@pytest.mark.asyncio
async def test_voice_clone_task_execution():
    prov = MockProvider()
    await prov.initialize()
    task = VoiceCloneTask(prov)
    res = await task.execute("Hello world", b"reference_audio")
    assert "cloned_audio_bytes" in res
    assert res["speaker_similarity"] > 0.0


@pytest.mark.asyncio
async def test_evaluation_task_execution():
    task = EvaluationTask()
    res = await task.execute("hello", "hello", latency_ms=120.0)
    assert res["wer"] == 0.05
    assert res["latency_ms"] == 120.0


@pytest.mark.asyncio
async def test_router_task_execution():
    task = RouterTask(max_queue_depth=10)
    res = await task.execute({"en": b"audio_en", "hi": b"audio_hi"})
    assert res["published_tracks"] == ["en", "hi"]
    assert res["status"] == "active"


@pytest.mark.asyncio
async def test_router_task_overflow():
    task = RouterTask(max_queue_depth=2)
    await task.execute({"en": b"1"})
    await task.execute({"en": b"2"})
    res = await task.execute({"en": b"3"})
    assert res["overflow_dropped"] is True


@pytest.mark.asyncio
async def test_translation_task_confidence():
    prov = MockProvider()
    await prov.initialize()
    task = TranslationTask(prov)
    res = await task.execute(b"\x00\x01" * 50)
    assert res["confidence"] >= 0.90
