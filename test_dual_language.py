# -*- coding: utf-8 -*-
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

"""
LiveDub Enterprise - Dual-Language Audio Pipeline Test
-------------------------------------------------------
File   : LDA recording.aac  (Hindi source audio)
Pass 1 : Hindi -> English
Pass 2 : Hindi -> Tamil
"""

import asyncio
import json
import subprocess
import time
import os

AUDIO_FILE = r"C:\Users\BIT\OneDrive\Documents\LDA recording.aac"
WS_BASE    = "ws://localhost:8000/ws/live"

SAMPLE_RATE   = 16000
CHANNELS      = 1
CHUNK_MS      = 200
CHUNK_SAMPLES = int(SAMPLE_RATE * CHUNK_MS / 1000)
CHUNK_BYTES   = CHUNK_SAMPLES * 2   # int16 = 2 bytes


# ── helpers ────────────────────────────────────────────────────────────────

def convert_audio_to_pcm(input_path: str) -> bytes:
    print(f"[ffmpeg] Converting: {os.path.basename(input_path)}")
    result = subprocess.run(
        ["ffmpeg", "-y", "-i", input_path,
         "-ar", str(SAMPLE_RATE), "-ac", str(CHANNELS),
         "-f", "s16le", "pipe:1"],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE,
    )
    if result.returncode != 0:
        print("[ffmpeg] ERROR:", result.stderr.decode()[-300:])
        sys.exit(1)
    pcm = result.stdout
    duration = len(pcm) / (SAMPLE_RATE * CHANNELS * 2)
    print(f"[ffmpeg] OK  => {len(pcm):,} bytes | {duration:.2f}s of audio\n")
    return pcm


async def run_pass(pcm_data: bytes, src: str, tgt: str, label: str) -> dict:
    """Stream all PCM chunks through /ws/live?src=&tgt= and return summary."""
    import websockets

    ws_url = f"{WS_BASE}?src={src}&tgt={tgt}"
    chunks = [
        pcm_data[i: i + CHUNK_BYTES]
        for i in range(0, len(pcm_data), CHUNK_BYTES)
        if len(pcm_data[i: i + CHUNK_BYTES]) == CHUNK_BYTES
    ]
    total = len(chunks)

    print(f"{'='*72}")
    print(f"  PASS: {label}  ({src.upper()} -> {tgt.upper()})")
    print(f"  URL : {ws_url}")
    print(f"  Chunks: {total} x {CHUNK_MS}ms = {total * CHUNK_MS / 1000:.1f}s")
    print(f"{'='*72}")
    print(f"  {'#':<5} {'Source':<38} {'Translation':<38} {'ms':>6}")
    print(f"  {'-'*90}")

    results = []
    total_lat = 0.0

    async with websockets.connect(ws_url, ping_interval=None) as ws:
        for idx, chunk in enumerate(chunks):
            t0 = time.perf_counter()
            await ws.send(chunk)
            raw = await ws.recv()
            elapsed = (time.perf_counter() - t0) * 1000
            total_lat += elapsed

            data = json.loads(raw)
            src_txt = data.get("source_text", "")[:36]
            tgt_txt = data.get("translated_text", "")[:36]
            print(f"  #{idx+1:<4} {src_txt:<38} {tgt_txt:<38} {elapsed:>6.1f}")
            results.append(data)

    avg_lat = total_lat / max(len(results), 1)
    last    = results[-1] if results else {}
    ev      = last.get("evaluation", {})

    summary = {
        "label"       : label,
        "source_lang" : src,
        "target_lang" : tgt,
        "chunks"      : len(results),
        "avg_latency" : round(avg_lat, 2),
        "source_text" : last.get("source_text", ""),
        "translation" : last.get("translated_text", ""),
        "wer"         : ev.get("wer", "—"),
        "cer"         : ev.get("cer", "—"),
        "rtf"         : ev.get("rtf", "—"),
        "speaker_sim" : ev.get("speaker_similarity", "—"),
    }
    return summary


def print_summary(summaries: list):
    print(f"\n{'='*72}")
    print("  DUAL-LANGUAGE PIPELINE RESULTS")
    print(f"  File: {os.path.basename(AUDIO_FILE)}")
    print(f"{'='*72}")
    for s in summaries:
        print(f"\n  [{s['source_lang'].upper()} -> {s['target_lang'].upper()}]  {s['label']}")
        print(f"  {'Source text':<20}: {s['source_text']}")
        print(f"  {'Translation':<20}: {s['translation']}")
        print(f"  {'Chunks processed':<20}: {s['chunks']}")
        print(f"  {'Avg chunk latency':<20}: {s['avg_latency']} ms")
        print(f"  {'WER':<20}: {s['wer']}")
        print(f"  {'CER':<20}: {s['cer']}")
        print(f"  {'RTF':<20}: {s['rtf']}")
        print(f"  {'Speaker Sim':<20}: {s['speaker_sim']}")
        print(f"  {'-'*60}")
    print(f"\n  STATUS: {'PASS' if len(summaries) == 2 else 'PARTIAL'} "
          f"({len(summaries)}/2 passes completed)")


# ── main ───────────────────────────────────────────────────────────────────

async def main():
    # Validate file
    if not os.path.exists(AUDIO_FILE):
        print(f"ERROR: File not found:\n  {AUDIO_FILE}")
        sys.exit(1)

    print(f"\n[info] File  : {AUDIO_FILE}")
    print(f"[info] Size  : {os.path.getsize(AUDIO_FILE):,} bytes\n")

    # Convert once
    pcm = convert_audio_to_pcm(AUDIO_FILE)

    # Ensure websockets available
    try:
        import websockets
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "websockets", "-q"])

    summaries = []

    # Pass 1: Hindi -> English
    s1 = await run_pass(pcm, src="hi", tgt="en", label="Hindi -> English")
    summaries.append(s1)

    print()  # blank line between passes

    # Pass 2: Hindi -> Tamil
    s2 = await run_pass(pcm, src="hi", tgt="ta", label="Hindi -> Tamil")
    summaries.append(s2)

    # Final report
    print_summary(summaries)


if __name__ == "__main__":
    asyncio.run(main())
