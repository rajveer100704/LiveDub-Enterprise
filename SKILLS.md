# LiveDub Enterprise — Engineering Skills & Domain Guidelines

This document specifies technical standards, domain guidelines, and capabilities expected across the codebase. Coding agents and human contributors MUST consult this guide when implementing or modifying features.

---

## Architectural Principles

1. **Single Source of Truth**: `config/supported_languages.json` is the sole source for language metadata, session modes, voice profiles, and feature flags. The frontend fetches this via `GET /languages` on mount.
2. **Event-Driven Communication**: Decouple task execution from Metrics, Replay, Observability, and Export using `EventBus` pub-sub with strongly-typed events.
3. **Provider Abstraction**: All speech backends implement `BaseProvider` and expose `ProviderCapabilities`. Routing is score-based (`IntelligentProviderRouter`), never hardcoded.
4. **Immutable Session State**: Tasks receive an immutable `SessionContext` snapshot created by `LanguageManager` — tasks read context, never mutate global state directly.
5. **Configuration Over Hardcoding**: Session modes (`conversation`, `live_meeting`, `conference`, `broadcast`, `dubbing`, `accessibility`) define runtime `PipelineStrategy` parameters in JSON.
6. **Async-First**: All I/O, WebSockets, model invocations, and network calls MUST use `async`/`await`.
7. **Replayability by Default**: Every session records an event-timeline trace (`trace.json`) allowing 1:1 synchronized replay of audio, pipeline glow, transcript, and metrics.
8. **Observability at Every Layer**: OpenTelemetry distributed trace IDs span from WebRTC frame ingest to output track playback.
9. **Feature Flags**: Enable or disable features (`multitarget`, `replay`, `voice_clone`, `provider_router`) via configuration.
10. **Backward Compatibility**: WebSockets accept raw PCM binary frames alongside JSON control frames without breaking existing clients.

---

## 1. Agent Architecture & Workflows

### LiveKit Agent Server Pattern
- **Session Lifecycle**: All live audio interactions MUST be bound to a `SessionManager` that tracks room connection state, participant identity, language selection, and reconnect lifecycle.
- **Supervisor Pattern**: A single long-lived `SupervisorAgent` orchestrates the LiveKit room session. It delegates discrete execution steps to lightweight **Workflow Tasks** (`tasks/`) via immutable `SessionContext`.
- **Workflow Tasks**:
  - `TranslationTask`: Slices incoming audio frames, runs Silero VAD, passes chunks to Meta Seamless for ASR and translation.
  - `VoiceCloneTask`: Uses cached speaker embeddings and CosyVoice2 for low-latency zero-shot TTS synthesis.
  - `EvaluationTask`: Computes real-time metrics (WER, CER, BLEU, Speaker Cosine Similarity, MOS, RTF) without blocking audio output.
  - `RouterTask`: Directs synthesized target-language audio streams to individual participant WebRTC tracks (1-to-N fan-out).

---

## 2. Language & Session Routing

- **LanguageManager**: Core Service owning source mode (`auto`/`manual`), detected language, multi-target fan-out (`target_langs`), voice profile, and conversation language timeline.
- **LanguagePair**: Dataclass representing `source`, `target`, `direction`, `locale`, and `script`.
- **Mid-Session Switching**: Dynamic hot-swapping via WebSocket control frame `{"type": "language_update"}` without disconnecting or closing the room.

---

## 3. Audio Buffer & DSP Pipeline

- **Audio Ring Buffer**: Use thread-safe `audio/buffer.py` ring buffers for non-blocking PCM frame storage.
- **Resampling**: Always resample incoming WebRTC audio (typically 48kHz stereo) to model input rate (16kHz mono) using `audio/resampler.py` via `scipy.signal` or `PyAV`.
- **VAD Windowing**: Apply Silero VAD sliding window (`audio/vad_window.py`) to detect speech boundaries before dispatching chunks to ASR tasks. Target audio chunk duration: **200ms – 500ms** for real-time streaming.

---

## 4. Provider Abstraction & Model Registry

- **Standardized Interface**: All speech model backends MUST implement `providers/base.py`:
  ```python
  class BaseProvider(ABC):
      @abstractmethod
      async def initialize(self) -> None: ...
      @abstractmethod
      async def infer(self, input_data: Any) -> Any: ...
      @abstractmethod
      async def stream(self, chunk_generator: AsyncGenerator[bytes, None]) -> AsyncGenerator[bytes, None]: ...
      @abstractmethod
      async def warmup(self) -> None: ...
      @abstractmethod
      async def shutdown(self) -> None: ...
      @abstractmethod
      async def health(self) -> Dict[str, Any]: ...
  ```
- **Provider Routing**: Use `registry/provider_router.py` score-based router evaluating 9 weighted operational signals (Health +20, Streaming +20, Voice Clone +15, Latency +15, Dialect +10, GPU +10, Auto Detect +10, Queue Depth -8, Batch +5).

---

## 5. Cache & Memory Layer

- **Speaker Embedding Cache**: Cache speaker embedding vectors (`cache/embedding_cache.py`) indexed by speaker ID / session hash to eliminate recomputation during zero-shot voice cloning.
- **Translation Cache**: Cache common short utterance translations to eliminate redundant model inference.

---

## 6. Speech Quality Evaluation & Metrics

- **WER / CER**: Compute Word Error Rate and Character Error Rate using `jiwer`.
- **Speaker Similarity**: Calculate Cosine Similarity between reference audio embedding and synthesized voice embedding using `scipy.spatial.distance.cosine`.
- **RTF (Real-Time Factor)**: $\text{RTF} = \frac{\text{Inference Processing Time (seconds)}}{\text{Audio Duration (seconds)}}$. Target $\text{RTF} < 0.5$ for seamless live dubbing.
- **End-to-End Latency**: Measured from speaker microphone frame capture to target listener audio frame emission (Target $< 800\text{ms}$).

---

## 7. Observability & Tracing

- **Distributed Tracing**: Instrument all audio chunk traversal pathways using OpenTelemetry (`monitoring/tracer.py`) with distributed Trace IDs exported to **Jaeger** (`http://localhost:16686`).
- **Prometheus Metrics**: Export custom metrics:
  - `livedub_asr_latency_seconds` (Histogram)
  - `livedub_tts_latency_seconds` (Histogram)
  - `livedub_e2e_latency_seconds` (Histogram)
  - `livedub_wer_score` (Gauge)
  - `livedub_rtf_ratio` (Gauge)
  - `livedub_active_sessions` (Gauge)

---

## 8. Replay & Session Export

- **Session Exports**: Support 4 formats via `GET /session/{id}/export?format=`:
  - `json`: Complete session object
  - `md`: Readable Markdown transcript
  - `metrics`: Evaluation score summary
  - `trace`: Event timeline for replay
- **Session Replay**: Event-driven replay reconstructing synchronized timeline of audio, pipeline glow, transcript, and metrics.

---

## 9. Fault Injection & Resilience Testing

- Implement controlled fault injection scripts (`faults/`):
  - `provider_failure.py`: Test graceful fallback when primary provider raises an exception.
  - `network_delay.py`: Test buffer behavior under 200ms–500ms network jitter.
  - `gpu_oom.py`: Test worker recovery upon Out-Of-Memory exceptions.
  - `packet_loss.py`: Test audio quality recovery under 5%–15% packet drop rates.

---

## 10. Coding Standards & Best Practices

- **Python Version**: Python 3.10+ with strict typing (`from typing import Optional, List, Dict, AsyncGenerator`).
- **Error Handling**: Never suppress exceptions silently. Log structured errors and update OpenTelemetry trace status.
- **Formatting**: Adhere to `ruff` and `black` standards.
