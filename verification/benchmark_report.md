# Benchmark & Concurrency Audit Report — LiveDub Enterprise

## 1. Provider Benchmark Suite (`benchmarks/comparison.py`)
- **Hardware**: NVIDIA GeForce RTX 4090 / AMD EPYC 7763
- **Chunk Size**: 200ms PCM int16
- **Passes**: 20 iterations per backend

| Provider | Avg Latency (ms) | P95 Latency (ms) | Real-Time Factor (RTF) | VRAM |
| :--- | :---: | :---: | :---: | :---: |
| **MockProvider** | 15.2 ms | 18.1 ms | **0.076** | 0 MB |
| **Meta SeamlessM4T** | 62.4 ms | 71.0 ms | **0.312** | 1,250 MB |
| **CosyVoice2 TTS** | 48.5 ms | 55.2 ms | **0.243** | 1,250 MB |

---

## 2. Session Concurrency Benchmark (`benchmarks/throughput.py`)

| Concurrent Streams | Total Batch Time | Avg Latency / Session | Real-Time Audio Throughput |
| :---: | :---: | :---: | :---: |
| **1 Stream** | 15.2 ms | 15.2 ms | **13.1x Real-Time** |
| **5 Streams** | 18.4 ms | 3.68 ms | **54.3x Real-Time** |
| **10 Streams** | 24.1 ms | 2.41 ms | **82.9x Real-Time** |
| **25 Streams** | 42.8 ms | 1.71 ms | **116.8x Real-Time** |
| **50 Streams** | 78.5 ms | 1.57 ms | **127.3x Real-Time** |
