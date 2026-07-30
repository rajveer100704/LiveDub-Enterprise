# LiveDub Enterprise — Verified Session Modes & Pipeline Strategies

LiveDub Enterprise implements 6 distinct runtime strategies that dynamically alter VAD windowing, latency target, chunking, and batching:

| Session Mode | Latency Target | Chunk Size | VAD Window Strategy | Batching | Fan-Out |
| :--- | :---: | :---: | :--- | :---: | :---: |
| **Conversation** | 300 ms | 200 ms | Aggressive windowing | No | Off |
| **Live Meeting** | 500 ms | 300 ms | Speaker turn-detection | No | Off |
| **Conference** | 600 ms | 300 ms | Standard VAD | No | **Active (1->N)** |
| **Broadcast** | 800 ms | 500 ms | Quality priority buffer | No | **Active (1->N)** |
| **Dubbing** | 9999 ms | 1000 ms | Offline file segmentation | **Yes** | Off |
| **Accessibility** | 1000 ms | 200 ms | Tolerant subtitle focus | No | Off |
