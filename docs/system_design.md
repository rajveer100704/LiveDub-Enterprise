# System Design Document — LiveDub Enterprise

## 1. Executive Summary & Intent
LiveDub Enterprise is a real-time multilingual speech translation, zero-shot voice cloning, and automated quality verification platform engineered for ultra-low latency ($< 800\text{ms}$ end-to-end) across live conferencing and offline video dubbing workflows. It is built to fulfill the technical standards of Sarvam AI's Machine Learning Engineer (Dubbing) role.

---

## 2. Functional & Non-Functional Requirements

### Functional Requirements
- **Real-Time Speech-to-Speech Translation (S2ST)**: Stream live microphone input, translate speech across Hindi, English, Tamil, Telugu, Kannada, Marathi, Bengali, and Gujarati.
- **Zero-Shot Voice Cloning**: Extract reference speaker embeddings dynamically to preserve speaker identity, timbre, and expressiveness in translated audio output.
- **Multi-Listener Fan-Out**: Route a single speaker input stream to $N$ separate target-language WebRTC tracks simultaneously.
- **Offline Video Dubbing**: Extract audio from uploaded MP4/MKV files, segment speech, translate, synthesize cloned voice audio, and remux with FFmpeg.
- **Automated QC Loop**: Measure Word Error Rate (WER), Character Error Rate (CER), BLEU score, Speaker Cosine Similarity, Real-Time Factor (RTF), and End-to-End Latency.

### Non-Functional Requirements
- **Latency**: Sub-second target ($< 800\text{ms}$ E2E from speaker microphone frame to listener playback).
- **Concurrency**: Scale to 100+ simultaneous translated audio rooms using LiveKit Agent Server session dispatching.
- **Fault Tolerance**: Resilient fallback to mock/secondary model providers upon CUDA OOM or network degradation.
- **Observability**: Distributed OpenTelemetry tracing with Jaeger trace visualization and Prometheus/Grafana metrics monitoring.

---

## 3. Architecture & Key Tradeoffs

### LiveKit Agent Orchestration vs Legacy Request/Response API
- **Tradeoff**: Traditional HTTP/WebSocket architectures require custom WebRTC negotiation, jitter buffers, and room management. LiveKit Agent Server provides native agent sessions, participant lifecycle management, and RTC track management out of the box.
- **Decision**: Centered orchestration on a long-lived `SupervisorAgent` dispatching tasks (`TranslationTask`, `VoiceCloneTask`, `EvaluationTask`, `RouterTask`) within LiveKit agent sessions.

### Provider Abstraction & Model Registry Pattern
- **Tradeoff**: Tightly coupling model inference with gateway logic yields quick prototypes but breaks maintainability.
- **Decision**: Abstracted model inference behind standard `BaseProvider` contracts (`providers/base.py`) managed by `model_registry.py`.

---

## 4. Scaling & Cost Strategy
- **Worker Auto-Scaling**: Scale LiveKit Agent worker processes dynamically based on active audio room count and GPU VRAM utilization.
- **Embedding Caching**: Cache speaker embedding vectors (`cache/embedding_cache.py`) to avoid repeated neural network passes during zero-shot cloning.
- **VAD Chunk Slicing**: Silero VAD windows slice audio into optimal 200ms–500ms chunks, avoiding compute waste on silence frames.
