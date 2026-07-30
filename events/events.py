import time
from dataclasses import dataclass, field
from typing import Any, Dict, Optional


@dataclass
class BaseEvent:
    """Base class for all system events."""

    session_id: str = "default_session"
    timestamp: float = field(default_factory=time.time)


@dataclass
class AudioReceived(BaseEvent):
    """Fired when an incoming PCM audio frame is captured from WebSockets / LiveKit track."""

    chunk: bytes = b""
    chunk_idx: int = 0
    sample_rate: int = 16000
    channels: int = 1


@dataclass
class SpeechDetected(BaseEvent):
    """Fired when Silero VAD detects active speech in an audio chunk."""

    chunk: bytes = b""
    chunk_idx: int = 0
    vad_confidence: float = 0.99
    is_speech: bool = True


@dataclass
class TranscriptReady(BaseEvent):
    """Fired when ASR completes speech recognition."""

    chunk_idx: int = 0
    source_text: str = ""
    detected_lang: str = "hi"
    confidence: float = 0.98
    asr_latency_ms: float = 28.0


@dataclass
class TranslationReady(BaseEvent):
    """Fired when NLLB / Seamless translation task produces translated text."""

    chunk_idx: int = 0
    source_text: str = ""
    translated_text: str = ""
    source_lang: str = "hi"
    target_lang: str = "en"
    translation_latency_ms: float = 18.0


@dataclass
class VoiceReady(BaseEvent):
    """Fired when CosyVoice2 zero-shot voice synthesis generates output PCM bytes."""

    chunk_idx: int = 0
    cloned_audio_bytes: bytes = b""
    voice_profile: str = "natural_female"
    speaker_similarity: float = 0.94
    tts_latency_ms: float = 22.0


@dataclass
class PlaybackStarted(BaseEvent):
    """Fired when WebRTC output track begins streaming target audio to listener."""

    chunk_idx: int = 0
    target_lang: str = "en"
    latency_ms: float = 220.0


@dataclass
class PlaybackFinished(BaseEvent):
    """Fired when target audio playback completes for a chunk."""

    chunk_idx: int = 0
    target_lang: str = "en"
    duration_ms: float = 200.0
    total_e2e_latency_ms: float = 225.0
    evaluation_metrics: Optional[Dict[str, Any]] = None
