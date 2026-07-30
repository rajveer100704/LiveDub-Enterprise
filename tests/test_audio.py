import pytest

from audio import (
    AudioChunker,
    AudioResampler,
    AudioRingBuffer,
    AudioTimestampTracker,
    VADWindowEvaluator,
)


@pytest.mark.asyncio
async def test_audio_ring_buffer_write_read():
    buf = AudioRingBuffer(capacity_bytes=100)
    await buf.write(b"1234567890")
    assert await buf.size() == 10
    data = await buf.read(5)
    assert data == b"12345"
    assert await buf.size() == 5


@pytest.mark.asyncio
async def test_audio_ring_buffer_overflow():
    buf = AudioRingBuffer(capacity_bytes=10)
    await buf.write(b"123456789012345")
    assert await buf.size() == 10


@pytest.mark.asyncio
async def test_audio_ring_buffer_clear():
    buf = AudioRingBuffer(capacity_bytes=100)
    await buf.write(b"abcdef")
    await buf.clear()
    assert await buf.size() == 0


def test_audio_resampler_pcm16():
    pcm = b"\x00\x01" * 480
    resampled = AudioResampler.resample_pcm16(pcm, 48000, 16000)
    assert len(resampled) > 0


def test_audio_resampler_empty_input():
    assert AudioResampler.resample_pcm16(b"", 48000, 16000) == b""


def test_audio_chunker_fixed_slice():
    chunker = AudioChunker(sample_rate=16000, chunk_ms=200)
    pcm = b"\x00\x01" * 16000  # 1 second
    chunks = chunker.slice_chunks(pcm)
    assert len(chunks) == 5


def test_vad_window_silence_detection():
    evaluator = VADWindowEvaluator(energy_threshold=0.01)
    silence = b"\x00\x00" * 160
    assert evaluator.is_speech(silence) is False


def test_audio_timestamp_tracker():
    tracker = AudioTimestampTracker()
    stamped = tracker.stamp_incoming(b"payload")
    assert stamped["sequence_id"] == 1
    outgoing = tracker.stamp_outgoing(stamped)
    assert "latency_ms" in outgoing
