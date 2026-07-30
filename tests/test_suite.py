import pytest

from audio import AudioResampler, AudioRingBuffer, VADWindowEvaluator
from faults import FaultInjector
from providers import MockProvider
from registry import ProviderRouter
from services import EvaluationHarness
from session import SessionManager


@pytest.mark.asyncio
async def test_audio_buffer():
    buf = AudioRingBuffer(capacity_bytes=100)
    await buf.write(b"1234567890")
    assert await buf.size() == 10
    data = await buf.read(5)
    assert data == b"12345"
    assert await buf.size() == 5


def test_audio_resampler():
    pcm = b"\x00\x01" * 480
    resampled = AudioResampler.resample_pcm16(pcm, 48000, 16000)
    assert len(resampled) > 0


def test_vad_window():
    evaluator = VADWindowEvaluator(energy_threshold=0.01)
    silence = b"\x00\x00" * 160
    assert evaluator.is_speech(silence) is False


@pytest.mark.asyncio
async def test_session_manager_and_speaker_switch():
    sm = SessionManager()
    state = sm.create_session("sess_1", "room_a")
    assert state.session_id == "sess_1"

    # Test speaker state switching
    spk1 = state.get_or_create_speaker("spk_101")
    assert spk1.speaker_id == "spk_101"
    spk2 = state.get_or_create_speaker("spk_102")
    assert spk2.speaker_id == "spk_102"
    assert len(state.speaker_states) == 2


@pytest.mark.asyncio
async def test_provider_router_fallback():
    primary = MockProvider("PrimaryMock")
    fallback = MockProvider("FallbackMock")
    await primary.initialize()
    await fallback.initialize()

    router = ProviderRouter(primary, fallback)
    res = await router.route_infer({"text": "Hello"})
    assert len(res.get("translated_text", res.get("text", ""))) > 0

    # Trigger simulated fallback
    router.use_fallback = True
    res_fb = await router.route_infer({"text": "Fallback Test"})
    assert len(res_fb.get("translated_text", res_fb.get("text", ""))) > 0


def test_fault_injector_packet_loss():
    assert FaultInjector.should_drop_packet(drop_rate=0.0) is False
    assert FaultInjector.should_drop_packet(drop_rate=1.0) is True


def test_evaluation_harness_operational_metrics():
    harness = EvaluationHarness()
    res = harness.evaluate_pipeline("hello world", "hello world", latency_ms=83.0)
    assert res["wer"] == 0.0
    assert "chunk_delay_ms" in res
    assert "buffer_occupancy_pct" in res
    assert "dropped_chunks" in res
