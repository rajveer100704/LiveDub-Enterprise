# LiveDub Enterprise — 2-3 Minute Video Demo & Presentation Script

This document details the step-by-step script, visual cues, and key talking points for demonstrating LiveDub Enterprise to technical recruiters, speech AI engineers, and system architects.

---

## 🎬 3-Minute Video Demo Script

### Act 1 — Platform Overview & Live Studio (0:00 – 0:45)
- **Visual**: Open `http://localhost:3000` (Live Studio). Show the dark glassmorphic studio interface, LiveWaveform canvas, and Agent State chips.
- **Narrator**:
  > *"Welcome to LiveDub Enterprise, a production-oriented Speech AI Platform built on LiveKit Agents, FastAPI, and Next.js 15. LiveDub is not a wrapper around a single API — it is a voice agent orchestration platform designed for real-time multilingual communication, zero-shot voice cloning, session replay, and automated quality evaluation."*
- **Action**: Highlight the top control bar showing session modes (`Conversation`, `Live Meeting`, `Conference`, `Broadcast`, `Dubbing`, `Accessibility`).

### Act 2 — Real-Time Streaming & Mid-Session Switching (0:45 – 1:30)
- **Action**: Click **"Start Live Session"**. Speak into microphone or stream sample audio (`Recording.m4a` / `LDA recording.aac`).
- **Visual**: Show live waveform animating, pipeline stages glowing green (`Mic Capture` $\rightarrow$ `Silero VAD` $\rightarrow$ `Seamless ASR` $\rightarrow$ `Translation` $\rightarrow$ `CosyVoice TTS`), and Hindi source transcript appearing on the left, English translation on the right.
- **Narrator**:
  > *"Notice the auto-detection chip: 'Detected: 🇮🇳 Hindi'. Audio frames are resampled to 16kHz PCM, processed through Silero VAD, translated via Meta Seamless, and synthesized using CosyVoice2. The steady-state chunk latency is under 220 milliseconds — well below the 1.0 Real-Time Factor threshold."*
- **Action**: Demonstrate **mid-session language hot-swap**. Change Target Language from English to Tamil (🇮🇳).
- **Visual**: WebSocket sends a `language_update` control frame. Subsequent chunks immediately output Tamil translation (`வணக்கம், நான் லைவ் டப் தளத்தை சோதிக்கிறேன்.`) without disconnecting or restarting the room.

### Act 3 — Multi-Target Fan-Out & Intelligent Router (1:30 – 2:15)
- **Action**: Toggle **Multi-target Fan-Out Mode**. Select English (🇬🇧), Tamil (🇮🇳), and Telugu (🇮🇳).
- **Visual**: Show `MultiTargetPanel` with `🟢 Live` status tags for selected languages. Show the `IntelligentProviderRouter` card displaying score: `85/100` evaluating health, streaming, voice clone, and latency signals.
- **Narrator**:
  > *"LiveDub supports 1-to-N multilingual fan-out for conference interpretation. One speaker's stream is translated into multiple target language tracks concurrently. Behind the scenes, an Intelligent Provider Router scores backends across 9 operational signals to guarantee SLA compliance."*

### Act 4 — 1:1 Event Timeline Replay & Export System (2:15 – 3:00)
- **Action**: Click **"End Session"**, then click **"Replay Session"** or navigate to `/sessions` and open `/replay/sess_live_9921`.
- **Visual**: Show the synchronized `ReplayViewer` scrubber. Drag the slider to Chunk #10. Show the transcript, audio waveform, pipeline glow, and latency metrics jump synchronously.
- **Narrator**:
  > *"Every session records an event-timeline trace. Using our SessionReplay engine, developers and quality engineers can replay any past session frame-by-frame with synchronized transcript, audio, and metric inspection. Sessions can be exported in 4 formats: Session JSON, Markdown Transcript, Metrics Summary, and Event Trace."*
- **Action**: Show `Export ▾` dropdown and click `Transcript (.md)` to display the exported markdown file.

---

## 📌 Elevator Pitch (For Resume / Interviews)

> *"I designed and built LiveDub Enterprise — a production-oriented Speech AI Platform that provides real-time multilingual translation, zero-shot voice cloning, 1-to-N conference fan-out, session replay, and automated quality evaluation. It features a Supervisor Agent orchestrating workflow tasks via immutable SessionContext, an async EventBus pub-sub bus, a 9-signal score-based provider router, and full OpenTelemetry tracing."*
