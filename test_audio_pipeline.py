# -*- coding: utf-8 -*-
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

"""
LiveDub Enterprise - Audio Pipeline Test
-----------------------------------------
Takes Recording.m4a, converts to 16kHz mono PCM,
sends 200ms chunks over WebSocket to /ws/live,
and prints the full translation results.
"""

import asyncio
import json
import subprocess
import sys
import time
import struct
import os

AUDIO_FILE = r"C:\users\bit\OneDrive\Documents\Sound Recordings\Recording.m4a"
WS_URL = "ws://localhost:8000/ws/live"

SAMPLE_RATE = 16000  # 16kHz
CHANNELS = 1
CHUNK_MS = 200        # 200ms per chunk
CHUNK_SAMPLES = int(SAMPLE_RATE * CHUNK_MS / 1000)   # 3200 samples
CHUNK_BYTES = CHUNK_SAMPLES * 2                        # int16 = 2 bytes each


def convert_audio_to_pcm(input_path: str) -> bytes:
    """Use ffmpeg to convert any audio format → 16kHz mono raw PCM (s16le)."""
    print(f"[ffmpeg] Converting: {input_path}")
    result = subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", input_path,
            "-ar", str(SAMPLE_RATE),
            "-ac", str(CHANNELS),
            "-f", "s16le",   # raw signed 16-bit little-endian
            "pipe:1",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if result.returncode != 0:
        print("[ffmpeg] ERROR:", result.stderr.decode()[-500:])
        sys.exit(1)
    pcm = result.stdout
    duration = len(pcm) / (SAMPLE_RATE * CHANNELS * 2)
    print(f"[ffmpeg] OK  — {len(pcm):,} bytes  |  {duration:.2f}s audio")
    return pcm


async def stream_audio_to_ws(pcm_data: bytes):
    """Send PCM chunks over WebSocket and collect results."""
    try:
        import websockets
    except ImportError:
        print("[pip] Installing websockets...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "websockets", "-q"])
        import websockets

    chunks = [
        pcm_data[i: i + CHUNK_BYTES]
        for i in range(0, len(pcm_data), CHUNK_BYTES)
        if len(pcm_data[i: i + CHUNK_BYTES]) == CHUNK_BYTES
    ]
    total = len(chunks)
    print(f"\n[ws] Connecting to {WS_URL}")
    print(f"[ws] Sending {total} chunks × {CHUNK_MS}ms = {total * CHUNK_MS / 1000:.1f}s\n")
    print("-" * 72)
    print(f"{'Chunk':<8} {'Source Text':<30} {'Translation':<30}")
    print("-" * 72)

    results = []
    total_latency = 0.0

    try:
        async with websockets.connect(WS_URL, ping_interval=None) as ws:
            for idx, chunk in enumerate(chunks):
                t0 = time.perf_counter()
                await ws.send(chunk)
                raw = await ws.recv()
                elapsed = (time.perf_counter() - t0) * 1000
                total_latency += elapsed

                data = json.loads(raw)
                src  = data.get("source_text", "")[:28]
                tgt  = data.get("translated_text", "")[:28]
                lat  = data.get("latency_ms", 0)
                wer  = data.get("evaluation", {}).get("wer", "—")
                rtf  = data.get("evaluation", {}).get("rtf", "—")

                print(f"  #{idx+1:<5} {src:<30} {tgt:<30}  {elapsed:.1f}ms")
                results.append(data)

    except Exception as e:
        print(f"\n[ws] ERROR: {e}")
        return results

    print("─" * 72)
    print(f"\n✅ Pipeline Test Complete")
    print(f"   Chunks processed  : {len(results)} / {total}")
    print(f"   Avg chunk latency : {total_latency / max(len(results),1):.1f} ms")
    print(f"   Total audio sent  : {total * CHUNK_MS / 1000:.1f}s")

    if results:
        last = results[-1]
        ev = last.get("evaluation", {})
        print(f"\n-- Last Chunk Evaluation ----------------------------------------")
        print(f"   Source text    : {last.get('source_text', '')}")
        print(f"   Translated     : {last.get('translated_text', '')}")
        print(f"   Pipeline ms    : {last.get('latency_ms', 0):.2f}")
        print(f"   WER            : {ev.get('wer', '—')}")
        print(f"   CER            : {ev.get('cer', '—')}")
        print(f"   RTF            : {ev.get('rtf', '—')}")
        print(f"   Speaker Sim    : {ev.get('speaker_similarity', '—')}")
        print(f"   MOS            : {ev.get('mos', '—')}")

    return results


async def main():
    # 1. Check file
    if not os.path.exists(AUDIO_FILE):
        print(f"ERROR: File not found: {AUDIO_FILE}")
        sys.exit(1)
    print(f"\n[info] Audio file : {AUDIO_FILE}")
    print(f"[info] File size  : {os.path.getsize(AUDIO_FILE):,} bytes\n")

    # 2. Convert
    pcm = convert_audio_to_pcm(AUDIO_FILE)

    # 3. Stream
    results = await stream_audio_to_ws(pcm)
    return results


if __name__ == "__main__":
    asyncio.run(main())
