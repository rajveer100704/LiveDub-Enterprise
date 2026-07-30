from session import (
    ConversationMemory,
    LanguageState,
    ParticipantMetadata,
    SessionManager,
    SpeakerState,
    TrackMapping,
)


def test_session_manager_crud():
    sm = SessionManager()
    state = sm.create_session("sess_100", "room_test")
    assert state.session_id == "sess_100"
    assert sm.get_session("sess_100") is not None
    sm.remove_session("sess_100")
    assert sm.get_session("sess_100") is None


def test_speaker_state_creation():
    spk = SpeakerState("spk_1")
    assert spk.speaker_id == "spk_1"
    assert spk.embedding is None


def test_language_state_defaults():
    lang_state = LanguageState()
    assert lang_state.source_lang == "hi"
    assert lang_state.target_langs == ["en"]


def test_track_mapping_set():
    tm = TrackMapping()
    tm.set_track("en", "track_en_123")
    assert tm.tracks["en"] == "track_en_123"


def test_participant_metadata():
    pm = ParticipantMetadata("p_1", "User A")
    assert pm.participant_id == "p_1"
    assert pm.identity == "User A"
    assert pm.is_publisher is True


def test_conversation_memory_history():
    mem = ConversationMemory(max_turns=2)
    mem.add_turn("spk_1", "orig_1", "trans_1", "hi", "en")
    mem.add_turn("spk_1", "orig_2", "trans_2", "hi", "en")
    mem.add_turn("spk_1", "orig_3", "trans_3", "hi", "en")
    assert len(mem.history) == 2
    assert mem.history[-1]["orig_text"] == "orig_3"
