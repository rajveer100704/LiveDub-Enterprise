# Architectural Design Tradeoffs — LiveDub Enterprise

## 1. LiveKit Agent Server vs Raw FastAPI WebSockets
- **Decision**: Centered voice orchestration on **LiveKit Agent Server** with a long-lived `SupervisorAgent` dispatching workflow tasks (`TranslationTask`, `VoiceCloneTask`, `RouterTask`).
- **Tradeoff**: Raw WebSockets require less initial infrastructure, but forcing custom WebRTC signaling, ICE candidate negotiations, and multi-user room fan-out creates unsustainable technical debt. LiveKit provides native participant lifecycle, WebRTC track management, and OpenTelemetry instrumentation out of the box.

---

## 2. Meta SeamlessM4T vs OpenAI Whisper + NLLB
- **Decision**: Primary ASR and Speech-to-Speech Translation engine uses **Meta SeamlessM4T / SeamlessStreaming**.
- **Tradeoff**: Combining OpenAI Whisper for ASR with NLLB for text translation introduces an intermediate text serialization step, increasing latency by 150ms–300ms. SeamlessM4T performs direct expressive speech-to-speech translation, minimizing end-to-end latency.

---

## 3. CosyVoice2 vs Bark / Coqui TTS
- **Decision**: Streaming TTS and zero-shot voice cloning uses **CosyVoice2**.
- **Tradeoff**: Bark offers high voice expressiveness but exhibits high RTF ($> 2.0$), rendering it unsuitable for real-time streaming. CosyVoice2 achieves sub-100ms streaming chunk generation ($\text{RTF} \approx 0.24$) while preserving reference speaker timbre via speaker embedding vectors.

---

## 4. In-Memory Embedding Cache vs Vector DB (Milvus/Qdrant)
- **Decision**: Ephemeral `cache/speaker_cache.py` uses python dictionary ring-buffers for active session speaker embeddings.
- **Tradeoff**: Persistent vector databases add network hop latency during live streams ($+15\text{ms}$). In-memory session caches provide sub-millisecond embedding lookup for real-time audio synthesis.
