"use client";

import React from "react";
import { MessageSquare, Users, Radio, Tv, Film, Accessibility } from "lucide-react";

export interface SessionModeConfig {
  name: string;
  description: string;
  latency_target_ms: number;
  chunk_ms: number;
  vad: string;
  batching: boolean;
  fan_out: boolean;
}

interface SessionModeSelectorProps {
  selectedMode: string;
  onSelectMode: (modeKey: string) => void;
}

const modesList = [
  { key: "conversation", name: "Conversation", icon: MessageSquare, target: "300ms", color: "cyan" },
  { key: "live_meeting", name: "Live Meeting", icon: Users, target: "500ms", color: "violet" },
  { key: "conference", name: "Conference", icon: Radio, target: "600ms", color: "blue" },
  { key: "broadcast", name: "Broadcast", icon: Tv, target: "800ms", color: "emerald" },
  { key: "dubbing", name: "Dubbing", icon: Film, target: "Batch", color: "amber" },
  { key: "accessibility", name: "Accessibility", icon: Accessibility, target: "1000ms", color: "rose" },
];

export default function SessionModeSelector({
  selectedMode,
  onSelectMode,
}: SessionModeSelectorProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
          Session Mode Strategy
        </span>
        <span className="text-[10px] text-white/30 font-mono">Runtime Strategy</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {modesList.map((m) => {
          const isSelected = selectedMode === m.key;
          const Icon = m.icon;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => onSelectMode(m.key)}
              className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? "bg-cyan-500/20 border-cyan-500/50 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/50"
                  : "bg-black/30 border-white/[0.06] text-white/40 hover:text-white/80 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-4 h-4 ${isSelected ? "text-cyan-400" : "text-white/40"}`} />
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/5 text-white/60">
                  {m.target}
                </span>
              </div>
              <div className="mt-2 text-xs font-bold truncate">{m.name}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
