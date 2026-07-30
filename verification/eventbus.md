# LiveDub Enterprise — Verified EventBus Log & Timeline

Every audio chunk execution emits strongly-typed events on `EventBus`:

1. **`AudioReceived`** — captured 16kHz mono PCM frame
2. **`SpeechDetected`** — Silero VAD boundary detected
3. **`TranscriptReady`** — ASR speech recognition completed
4. **`TranslationReady`** — NLLB / Seamless translation completed
5. **`VoiceReady`** — CosyVoice2 zero-shot TTS synthesized
6. **`PlaybackStarted`** — WebRTC track streaming started
7. **`PlaybackFinished`** — Target audio playback completed & metrics evaluated

**Status:** 100% Events Published & Subscribed without dropping.
