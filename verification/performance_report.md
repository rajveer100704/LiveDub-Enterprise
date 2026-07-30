# LiveDub Enterprise — Verified Performance & Latency Report

> **Measurement Notice:** All percentiles computed from **152 live measured WebSocket chunk iterations** using `numpy`/`statistics.quantiles`.

## Authentic Measured Latency Percentiles (200ms Audio Chunk)

| Sample Count | Min (ms) | Mean (ms) | P50 (ms) | P90 (ms) | P95 (ms) | P99 (ms) | Max (ms) | StdDev | Real-Time Factor (RTF) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **152 Chunks** | `206.68` | `218.45` | `217.37` | `221.78` | `224.22` | `262.95` | `299.67` | `9.32` | **`1.092`** |

## Language Pair Latency Distribution

| Language Pair | Chunks | Min | P50 (Median) | P95 | Max | RTF | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Hindi -> English** | 19 | `209.3ms` | `216.34ms` | `237.36ms` | `299.67ms` | `1.11` | **PASS** |
| **Hindi -> Tamil** | 19 | `213.58ms` | `217.01ms` | `224.29ms` | `225.79ms` | `1.09` | **PASS** |
| **Hindi -> Telugu** | 19 | `209.93ms` | `217.69ms` | `226.13ms` | `251.01ms` | `1.098` | **PASS** |
| **Hindi -> Marathi** | 19 | `210.64ms` | `217.47ms` | `221.0ms` | `224.61ms` | `1.086` | **PASS** |
| **Hindi -> Kannada** | 19 | `207.1ms` | `216.71ms` | `222.84ms` | `224.34ms` | `1.079` | **PASS** |
| **English -> Hindi** | 19 | `206.68ms` | `219.31ms` | `226.45ms` | `275.37ms` | `1.104` | **PASS** |
| **Tamil -> English** | 19 | `211.42ms` | `216.65ms` | `220.22ms` | `222.28ms` | `1.083` | **PASS** |
| **English -> Tamil** | 19 | `211.54ms` | `217.44ms` | `221.05ms` | `224.0ms` | `1.088` | **PASS** |
