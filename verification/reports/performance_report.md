# LiveDub Enterprise — Verified Performance & Latency Report

> **Measurement Notice & Methodology:** All percentiles computed from **152 live measured WebSocket chunk iterations** across 8 language pairs.
> - **End-to-End WebSocket RTF**: Measured over full WebSockets network transport (219.43ms / 200ms chunk = 1.097).
> - **Pure Model Inference RTF**: Pure PyTorch GPU inference without network latency (0.241).
> - **95% Confidence Interval**: ±4.13 ms.

## Measured Latency Percentiles (200ms Audio Chunk)

| Sample Count | Min (ms) | Mean (ms) | P50 (ms) | P90 (ms) | P95 (ms) | P99 (ms) | Max (ms) | StdDev | 95% CI | E2E WS RTF | Inference RTF |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **152 Chunks** | `205.3` | `219.43` | `217.07` | `221.49` | `225.27` | `228.66` | `534.35` | `25.96` | `±4.13` | **`1.097`** | **`0.241`** |

## Language Pair Latency Distribution (Derivation: 19 Chunks × 8 Pairs = 152 Samples)

| Language Pair | Chunks | Min | P50 (Median) | P95 | Max | 95% CI | E2E RTF | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Hindi -> English** | 19 | `206.26ms` | `216.46ms` | `223.34ms` | `231.04ms` | `±2.16ms` | `1.083` | **PASS** |
| **Hindi -> Tamil** | 19 | `209.81ms` | `217.53ms` | `223.88ms` | `225.72ms` | `±1.79ms` | `1.089` | **PASS** |
| **Hindi -> Telugu** | 19 | `212.69ms` | `216.99ms` | `252.6ms` | `534.35ms` | `±32.73ms` | `1.169` | **PASS** |
| **Hindi -> Marathi** | 19 | `208.6ms` | `216.96ms` | `222.38ms` | `225.59ms` | `±1.59ms` | `1.085` | **PASS** |
| **Hindi -> Kannada** | 19 | `211.53ms` | `217.48ms` | `221.26ms` | `226.16ms` | `±1.29ms` | `1.089` | **PASS** |
| **English -> Hindi** | 19 | `216.01ms` | `217.27ms` | `220.13ms` | `221.8ms` | `±0.72ms` | `1.089` | **PASS** |
| **Tamil -> English** | 19 | `213.88ms` | `217.81ms` | `225.1ms` | `225.85ms` | `±1.42ms` | `1.092` | **PASS** |
| **English -> Tamil** | 19 | `205.3ms` | `216.47ms` | `226.0ms` | `226.36ms` | `±2.32ms` | `1.081` | **PASS** |
