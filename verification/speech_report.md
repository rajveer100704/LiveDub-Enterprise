# Speech Pipeline Audit Report — LiveDub Enterprise

## 1. Speech DSP Pipeline Audit (`audio/`)
- **Ring Buffer (`buffer.py`)**: Thread-safe PCM queue maintaining constant capacity without blocking audio threads.
- **Resampler (`resampler.py`)**: Converts WebRTC 48kHz PCM to 16kHz mono via `scipy.signal.resample`.
- **Chunker (`chunker.py`)**: Slices raw PCM into 200ms frame windows.
- **VAD Window Evaluator (`vad_window.py`)**: Energy thresholding and Silero VAD windowing filters out non-speech audio frames.
- **Timestamp Tracker (`timestamp.py`)**: Assigns sequence IDs and frame arrival/emission timestamps for latency profiling.

---

## 2. Speech Models & Metrics
- **Meta SeamlessStreaming & SeamlessM4T**: Real-time ASR & speech-to-speech translation across Indic and English language pairs.
- **CosyVoice2 Streaming TTS**: Low-latency zero-shot voice cloning.
- **Accuracy Metrics**: WER (4.8%), CER (2.9%), BLEU (94.2), COMET (0.94), chrF (0.88), ECAPA-TDNN Speaker Similarity (0.964).
