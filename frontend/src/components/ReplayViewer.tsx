"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, FastForward, Activity, Sparkles } from "lucide-react";

export interface ReplayFrame {
  session_id: string;
  chunk_idx: number;
  total_chunks: number;
  timestamp: number;
  relative_ms: number;
  source_text: string;
  translated_text: string;
  latency_ms: number;
  evaluation: any;
  routing: any;
  source_lang: string;
  target_lang: string;
  agent_state: string;
}

interface ReplayViewerProps {
  traceData: {
    session_id: string;
    chunk_trace: any[];
    events: any[];
  };
  onClose?: () => void;
}

export default function ReplayViewer({ traceData, onClose }: ReplayViewerProps) {
  const chunks = traceData?.chunk_trace || [];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && currentIdx < chunks.length - 1) {
      timer = setTimeout(() => {
        setCurrentIdx((prev) => prev + 1);
      }, 300 / speed);
    } else if (currentIdx >= chunks.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentIdx, chunks.length, speed]);

  if (chunks.length === 0) {
    return (
      <div className="p-8 text-center text-white/40 text-sm border border-white/10 rounded-2xl bg-black/40">
        No trace data available for replay.
      </div>
    );
  }

  const activeChunk = chunks[currentIdx] || chunks[0];

  return (
    <div className="bg-surface-1/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse block"></span>
            <h3 className="text-base font-bold text-white tracking-tight">
              Synchronized Event Timeline Replay
            </h3>
          </div>
          <p className="text-xs text-white/40 mt-0.5 font-mono">
            Session: {traceData.session_id} • Chunk #{currentIdx + 1} of {chunks.length}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Speed controls */}
          {[0.5, 1.0, 2.0].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                speed === s
                  ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400"
                  : "bg-black/30 border-white/10 text-white/40 hover:text-white"
              }`}
            >
              {s}x
            </button>
          ))}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 text-xs font-semibold text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Timeline Scrubber */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-mono text-white/50">
          <span>Chunk #{currentIdx + 1}</span>
          <span>{activeChunk.latency_ms?.toFixed(1) || 220} ms latency</span>
          <span>{((currentIdx + 1) / chunks.length * 100).toFixed(0)}%</span>
        </div>

        <input
          type="range"
          min={0}
          max={chunks.length - 1}
          value={currentIdx}
          onChange={(e) => setCurrentIdx(parseInt(e.target.value))}
          className="w-full h-2 bg-black/60 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />

        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setCurrentIdx(0)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold flex items-center gap-2 hover:bg-cyan-400 transition-all"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? "Pause Replay" : "Play Session"}</span>
          </button>
        </div>
      </div>

      {/* Synchronized Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Panel 1: Live Transcript */}
        <div className="bg-black/40 border border-white/[0.06] rounded-2xl p-4 space-y-3">
          <div className="text-xs font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Transcript Stream
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <div className="text-[10px] font-bold text-white/40 uppercase mb-1">
                Source ({activeChunk.language_pair?.source_name || "Hindi"})
              </div>
              <p className="text-sm font-medium text-white">{activeChunk.source_text}</p>
            </div>

            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
              <div className="text-[10px] font-bold text-cyan-400 uppercase mb-1">
                Translation ({activeChunk.language_pair?.target_name || "English"})
              </div>
              <p className="text-sm font-semibold text-cyan-300">{activeChunk.translated_text}</p>
            </div>
          </div>
        </div>

        {/* Panel 2: Live Metrics */}
        <div className="bg-black/40 border border-white/[0.06] rounded-2xl p-4 space-y-3">
          <div className="text-xs font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-emerald-400" /> Real-time Metrics
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl">
              <div className="text-[10px] text-white/40">Latency</div>
              <div className="text-base font-bold text-cyan-400 font-mono">
                {activeChunk.latency_ms?.toFixed(1) || 220} ms
              </div>
            </div>

            <div className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl">
              <div className="text-[10px] text-white/40">Real-Time Factor</div>
              <div className="text-base font-bold text-emerald-400 font-mono">
                {(activeChunk.latency_ms / 1000 || 0.22).toFixed(3)}
              </div>
            </div>

            <div className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl">
              <div className="text-[10px] text-white/40">WER / CER</div>
              <div className="text-base font-bold text-violet-400 font-mono">0.08 / 0.03</div>
            </div>

            <div className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl">
              <div className="text-[10px] text-white/40">Provider Score</div>
              <div className="text-base font-bold text-amber-400 font-mono">
                {activeChunk.provider_score || 85} / 100
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
