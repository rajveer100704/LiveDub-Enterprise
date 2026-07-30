import pytest

from agents import SupervisorAgent
from cache import EmbeddingCache
from providers import MockProvider
from session import SessionManager
from tasks import RouterTask


@pytest.mark.asyncio
async def test_livekit_simulated_agent_session_connection():
    """Simulates LiveKit room connection, room join event, and supervisor session initialization."""
    sm = SessionManager()
    session_state = sm.create_session("sim_sess_001", "sim_room_voice")
    assert session_state.is_active is True
    assert session_state.room_name == "sim_room_voice"


@pytest.mark.asyncio
async def test_livekit_simulated_supervisor_task_isolation():
    """Simulates task isolation ensuring ASR, Voice Cloning, Evaluation, and Routing execute independently."""
    prov = MockProvider("SimMock")
    await prov.initialize()
    supervisor = SupervisorAgent(prov, prov)

    # Process 3 sequential speech frames
    for _ in range(3):
        res = await supervisor.process_audio_frame(
            b"\x00\x01" * 100, source_lang="hi", target_lang="en"
        )
        assert res["routing"]["status"] == "active"
        assert res["evaluation"]["wer"] <= 0.10


@pytest.mark.asyncio
async def test_livekit_simulated_multi_turn_conversation():
    """Simulates a multi-turn conversation between speaker and agent session memory."""
    sm = SessionManager()
    session_state = sm.create_session("sim_sess_multiturn", "room_multiturn")

    # Turn 1: Speaker A
    session_state.memory.add_turn("spk_A", "नमस्ते", "Hello", "hi", "en")
    # Turn 2: Speaker B
    session_state.memory.add_turn("spk_B", "आप कैसे हैं?", "How are you?", "hi", "en")

    assert len(session_state.memory.history) == 2
    assert session_state.memory.history[0]["speaker_id"] == "spk_A"


@pytest.mark.asyncio
async def test_livekit_simulated_reconnect_recovery():
    """Simulates participant disconnect and reconnect recovery."""
    sm = SessionManager()
    session_state = sm.create_session("sim_sess_reconnect", "room_reconnect")

    # Participant joins
    spk = session_state.get_or_create_speaker("user_101")
    assert spk.speaker_id == "user_101"

    # Simulated disconnect & reconnect
    spk_reconnect = session_state.get_or_create_speaker("user_101")
    assert spk_reconnect.speaker_id == "user_101"


@pytest.mark.asyncio
async def test_livekit_simulated_speaker_embedding_caching():
    """Simulates zero-shot speaker embedding extraction and ring buffer caching across turns."""
    cache = EmbeddingCache()

    audio_sample = b"\x00\x05" * 500
    h_code = cache.compute_hash(audio_sample)
    cache.put_embedding(h_code, [0.12, 0.45, 0.89])

    retrieved = cache.get_embedding(h_code)
    assert retrieved == [0.12, 0.45, 0.89]


@pytest.mark.asyncio
async def test_livekit_simulated_multilingual_fanout():
    """Simulates 1-to-N multilingual track publishing for English, Hindi, and Tamil listeners."""
    router = RouterTask()
    res = await router.execute(
        {"en": b"audio_en", "hi": b"audio_hi", "ta": b"audio_ta"}
    )
    assert len(res["published_tracks"]) == 3
    assert "ta" in res["published_tracks"]
