# LiveDub Enterprise — Verified SessionReplay & Timeline Report

- **Replay Engine**: `session/session_replay.py`
- **Replay Route**: `/replay/[id]`
- **SSE Stream**: `GET /session/{id}/replay?speed=1.0`

## Synchronized Playback Verification
- **Pipeline Glow**: Advances in lockstep with chunk execution index.
- **Transcript Stream**: Displays original source text & translated text at exact relative timestamp offsets.
- **Metrics Dashboard**: Latency, RTF, WER, CER, and Provider score update live per frame.
- **Speed Controls**: Verified at `0.5x`, `1.0x`, and `2.0x` speeds.
