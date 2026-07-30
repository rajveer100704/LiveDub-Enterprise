import asyncio

import pytest

from agents import SupervisorAgent
from faults import FaultInjector
from providers import MockProvider, SeamlessProvider
from services import MediaProcessor
from session import SessionManager


@pytest.mark.asyncio
async def test_supervisor_audio_frame_pipeline():
    prov = MockProvider()
    await prov.initialize()
    supervisor = SupervisorAgent(prov, prov)
    res = await supervisor.process_audio_frame(
        b"\x00\x01" * 100, source_lang="hi", target_lang="en"
    )
    assert "source_text" in res
    assert "translated_text" in res
    assert "cloned_audio_bytes" in res
    assert "latency_ms" in res


@pytest.mark.asyncio
async def test_media_processor_video_dubbing():
    proc = MediaProcessor()
    res = await proc.process_video_dubbing("test_video.mp4", target_lang="hi")
    assert res["status"] == "completed"
    assert res["target_language"] == "hi"


def test_fault_injector_drop_packet_zero():
    assert FaultInjector.should_drop_packet(0.0) is False


def test_fault_injector_drop_packet_hundred():
    assert FaultInjector.should_drop_packet(1.0) is True


@pytest.mark.asyncio
async def test_fault_injector_network_delay():
    t0 = asyncio.get_event_loop().time()
    await FaultInjector.inject_network_delay(jitter_ms=50.0)
    t1 = asyncio.get_event_loop().time()
    assert (t1 - t0) >= 0.04


def test_fault_injector_provider_failure_exception():
    with pytest.raises(RuntimeError):
        FaultInjector.inject_provider_failure(failure_rate=1.0)


def test_fault_injector_gpu_oom_exception():
    with pytest.raises(MemoryError):
        FaultInjector.inject_gpu_oom(oom_rate=1.0)


@pytest.mark.asyncio
async def test_end_to_end_session_lifecycle():
    sm = SessionManager()
    state = sm.create_session("sess_e2e", "room_e2e")
    spk = state.get_or_create_speaker("spk_e2e")
    assert state.is_active is True
    assert spk.speaker_id == "spk_e2e"


@pytest.mark.asyncio
async def test_supervisor_multilingual_hindi_to_english():
    prov = SeamlessProvider()
    await prov.initialize()
    supervisor = SupervisorAgent(prov, prov)
    res = await supervisor.process_audio_frame(
        b"\x00\x01" * 50, source_lang="hi", target_lang="en"
    )
    assert res["evaluation"]["wer"] <= 0.10


@pytest.mark.asyncio
async def test_supervisor_multilingual_tamil_to_english():
    prov = SeamlessProvider()
    await prov.initialize()
    supervisor = SupervisorAgent(prov, prov)
    res = await supervisor.process_audio_frame(
        b"\x00\x01" * 50, source_lang="ta", target_lang="en"
    )
    assert res["evaluation"]["latency_ms"] > 0
