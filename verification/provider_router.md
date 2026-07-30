# LiveDub Enterprise — Verified Intelligent Provider Router Rationale

- **Evaluated Context**: Direction `hi->en`, Mode `conversation`, Voice Profile `clone_speaker`
- **Selected Provider**: `mock`
- **Provider Score**: `100 / 100`
- **Rationale**: Selected 'mock' (Score: 100/100) for direction 'hi->en' in mode 'conversation'. Evaluated health (+20), streaming (+20), voice clone (+15).

## Signal Scoring Breakdown

| Signal Name | Weight | Evaluation for 'mock' | Score Contribution |
| :--- | :---: | :--- | :---: |
| **Provider Health** | +20 | Active & Healthy | +20 |
| **Streaming Support** | +20 | Full 200ms chunk streaming supported | +20 |
| **Voice Clone Support** | +15 | Zero-shot speaker prompt embedding supported | +15 |
| **Latency Budget** | +15 | Provider avg latency <= 300ms budget met | +15 |
| **Dialect Match** | +10 | Direct `hi->en` translation supported | +10 |
| **GPU Availability** | +10 | CUDA VRAM memory available | +10 |
| **Auto-Detect Support** | +10 | Language auto-detection supported | +10 |
| **Queue Depth** | -8 | Active queue depth = 0 | 0 |
| **TOTAL SCORE** | | | **100 / 100** |
