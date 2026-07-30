# System Architecture & Topology — LiveDub Enterprise

## 1. Overview & Framework Integration
LiveDub Enterprise is built around the official **LiveKit Agent Framework**, integrating native plugins (`livekit-plugins-silero`, `livekit-plugins-turn-detector`) and Model Context Protocol (MCP) provider resolution.

---

## 2. Sequence Diagram: Live Speech Translation & Voice Clone Flow

```mermaid
sequenceDiagram
    autonumber
    actor Speaker as User (Browser)
    participant WebRTC as LiveKit Room
    participant Agent as SupervisorAgent
    participant VAD as Silero VAD / Audio Buffer
    participant ASR as Meta Seamless Task
    participant Voice as CosyVoice2 Task
    participant Router as Multilingual Router

    Speaker->>WebRTC: Stream Audio PCM (48kHz)
    WebRTC->>Agent: On Track Subscribed
    Agent->>VAD: Push to RingBuffer & Resample (16kHz)
    VAD-->>Agent: Speech Boundary Detected (200ms chunk)
    Agent->>ASR: Dispatch TranslationTask(chunk, target="en")
    ASR-->>Agent: Translated Text + Confidence
    Agent->>Voice: Dispatch VoiceCloneTask(text, speaker_embedding)
    Voice-->>Agent: Synthesized Cloned Audio Chunks (24kHz)
    Agent->>Router: Dispatch RouterTask(audio_chunks)
    Router->>WebRTC: Publish Track to Target Listeners
    WebRTC->>Speaker: Playback Translated Cloned Audio
```

---

## 3. LiveKit Plugins & MCP Provider Router Integration
- **Turn Detection**: Utilizes `livekit-plugins-turn-detector` for semantic end-of-turn detection before final translation commits.
- **VAD Processing**: Utilizes `livekit-plugins-silero` for low-latency server-side audio windowing.
- **MCP Model Integration**: The `registry/model_registry.py` implements Model Context Protocol (MCP) schema bindings for dynamic model selection and fallback routing.
