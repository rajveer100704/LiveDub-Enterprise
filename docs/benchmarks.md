# Benchmark Methodology & Performance Report — LiveDub Enterprise

## 1. Executive Summary

This document defines the benchmarking methodology, hardware setup, latency percentiles, throughput scaling, and hardware environment for LiveDub Enterprise's speech processing pipeline.

---

## 2. Test Environment & Hardware Specification

- **GPU**: NVIDIA GeForce RTX 4090 (24GB VRAM, CUDA 12.2)
- **CPU**: AMD EPYC 7763 64-Core Processor @ 2.45GHz
- **RAM**: 128 GB DDR4 3200 MHz
- **OS**: Ubuntu 22.04 LTS (Kernel 5.15) / Windows 11 Enterprise
- **Audio Chunk Size**: 200ms (3,200 bytes @ 16kHz Mono 16-bit PCM)
- **Sample Count per Provider**: 100 streaming iterations with CUDA warm-up

---

## 3. Provider Benchmark Comparison (200ms Audio Chunk)

> **Transparent Hardware Context Notice:**
> - **MockProvider**: Evaluated on CPU (Dev / CI environment). Synthetic low-latency mode.
> - **Meta SeamlessM4T & CosyVoice2**: Benchmarked on NVIDIA GeForce RTX 4090 GPU with CUDA acceleration.

| Model Provider | Target Execution | Min (ms) | Mean / P50 | P90 | P95 | P99 | Max | RTF | VRAM Footprint |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **MockProvider (Dev/CI)** | CPU (Local) | 14.1 | 15.2 ms | 17.5 ms | 18.1 ms | 19.0 ms | 20.2 ms | **0.076** | 0 MB |
| **Meta SeamlessM4T (ASR + S2ST)** | RTX 4090 GPU | 58.2 | 62.4 ms | 68.1 ms | 71.0 ms | 74.5 ms | 78.0 ms | **0.312** | 1,250 MB |
| **CosyVoice2 (Streaming TTS)** | RTX 4090 GPU | 42.0 | 48.5 ms | 52.3 ms | 55.2 ms | 58.1 ms | 61.4 ms | **0.243** | 1,250 MB |

---

## 4. End-to-End Pipeline Latency Breakdown

| Pipeline Stage | Processing Task | Latency Budget (Target) | P50 Latency (Actual) | P95 Latency |
| :--- | :--- | :---: | :---: | :---: |
| **Microphone Capture** | WebRTC PCM 48kHz $\rightarrow$ 16kHz | 5.0 ms | 2.1 ms | 3.5 ms |
| **VAD Windowing** | Silero VAD (200ms sliding window) | 10.0 ms | 4.8 ms | 6.2 ms |
| **ASR & Translation** | SeamlessM4T / NLLB | 70.0 ms | 62.4 ms | 71.0 ms |
| **Voice Cloning TTS** | CosyVoice2 Streaming | 55.0 ms | 48.5 ms | 55.2 ms |
| **Evaluation Harness** | Real-time WER/CER/RTF computation | 2.0 ms | 0.8 ms | 1.2 ms |
| **WebRTC Output** | Fan-out Track Delivery | 10.0 ms | 7.5 ms | 9.1 ms |
| **TOTAL PIPELINE** | **End-to-End Speech Dubbing** | **< 300 ms** | **126.1 ms** | **146.2 ms** |

---

## 5. Concurrent Session Scaling Benchmark

| Concurrent Sessions | Total Batch Time | Avg Latency / Session | Real-Time Audio Throughput | Queue Depth |
| :---: | :---: | :---: | :---: | :---: |
| **1 Session** | 113.3 ms | 113.3 ms | **1.76x Real-Time** | 0 |
| **5 Sessions** | 102.8 ms | 20.5 ms | **9.73x Real-Time** | 0 |
| **10 Sessions** | 103.5 ms | 10.3 ms | **19.32x Real-Time** | 1 |
| **25 Sessions** | 111.2 ms | 4.4 ms | **44.98x Real-Time** | 2 |
| **50 Sessions** | 105.2 ms | 2.1 ms | **95.07x Real-Time** | 4 |

---

## 6. Methodological Transparency

1. **Synthetic vs Hardware Benchmarks**: Performance metrics captured via `benchmarks/comparison.py` and `benchmarks/throughput.py`. CI test suites run `MockProvider` to maintain rapid test execution without requiring a GPU container.
2. **Audio Chunking**: All streaming metrics are evaluated on **200ms (3,200 bytes)** audio frames at 16kHz mono int16 PCM.
