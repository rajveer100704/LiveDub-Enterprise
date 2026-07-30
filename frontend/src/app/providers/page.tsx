"use client";

import React from "react";
import { Cpu, Zap, Globe, Server, Shield } from "lucide-react";

const providers = [
  {
    name: "Meta SeamlessM4T",
    description: "Speech-to-Speech Translation & ASR",
    status: "healthy",
    latency: "154.8ms",
    rtf: "0.774",
    languages: ["English", "Hindi", "Tamil", "Telugu", "Marathi", "Kannada", "Bengali"],
    capabilities: ["Streaming", "S2ST"],
    priority: 1,
    gpuVram: "1,250 MB",
    routingReason: "Target language 'hi' supported, latency budget ≤ 200ms met, priority 1 active",
  },
  {
    name: "CosyVoice2-300M",
    description: "Zero-Shot Streaming Voice Cloning",
    status: "healthy",
    latency: "124.6ms",
    rtf: "0.623",
    languages: ["English", "Hindi", "Tamil", "Telugu", "Chinese", "Japanese", "Korean"],
    capabilities: ["Voice Clone", "Streaming"],
    priority: 1,
    gpuVram: "1,250 MB",
    routingReason: "Voice cloning required, speaker embedding available, streaming synthesis active",
  },
  {
    name: "MockProvider",
    description: "CI/CD Testing Engine — No GPU",
    status: "healthy",
    latency: "109.1ms",
    rtf: "0.545",
    languages: ["English", "Hindi", "Tamil", "Telugu", "Marathi", "Kannada"],
    capabilities: ["Clone", "Streaming"],
    priority: 3,
    gpuVram: "0 MB",
    routingReason: "Fallback provider for CI/CD pipelines, no GPU dependencies",
  },
];

const routingLog = [
  { time: "19:26:01", provider: "SeamlessM4T", reason: "Hindi ASR + S2ST, P1 active, RTF 0.77, latency budget met" },
  { time: "19:26:02", provider: "CosyVoice2", reason: "Voice clone required, ECAPA-TDNN embedding cached, streaming" },
  { time: "19:26:05", provider: "SeamlessM4T", reason: "Continued session, same language pair, re-use warm model" },
  { time: "19:30:15", provider: "SeamlessM4T", reason: "Tamil ASR request, language switch detected, P1 re-routed" },
];

const statusConfig: Record<string, { dot: string; text: string; label: string; glow: string }> = {
  healthy: { dot: "bg-emerald-400", text: "text-emerald-400/70", label: "Healthy", glow: "shadow-[0_0_12px_rgba(52,211,153,0.15)]" },
  degraded: { dot: "bg-amber-400", text: "text-amber-400/70", label: "Degraded", glow: "shadow-[0_0_12px_rgba(251,191,36,0.15)]" },
  offline: { dot: "bg-rose-400", text: "text-rose-400/70", label: "Offline", glow: "" },
};

export default function ProvidersPage() {
  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <Cpu className="w-5 h-5 text-violet-400/60" />
          <h1 className="text-xl font-extrabold text-white/90 tracking-tight">Model Providers</h1>
        </div>
        <p className="text-sm text-white/25">Intelligent model registry, health monitoring, and dynamic routing</p>
      </div>

      {/* Provider Cards */}
      <div className="grid grid-cols-3 gap-4 stagger-children">
        {providers.map((prov) => {
          const sc = statusConfig[prov.status];
          return (
            <div key={prov.name} className={`glass p-5 rounded-2xl group hover:border-white/[0.1] transition-all duration-300 ${sc.glow}`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-[15px] font-bold text-white/80 group-hover:text-white transition-colors">{prov.name}</h3>
                  <p className="text-[11px] text-white/20 mt-0.5">{prov.description}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="relative">
                    <span className={`w-2 h-2 rounded-full ${sc.dot} block`} />
                    <span className={`absolute inset-0 w-2 h-2 rounded-full ${sc.dot} animate-ping opacity-30`} />
                  </div>
                  <span className={`text-[10px] font-bold ${sc.text}`}>{sc.label}</span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="glass-inner p-2.5 rounded-lg">
                  <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block">Latency</span>
                  <span className="text-sm font-bold font-mono text-cyan-400/80">{prov.latency}</span>
                </div>
                <div className="glass-inner p-2.5 rounded-lg">
                  <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block">RTF</span>
                  <span className="text-sm font-bold font-mono text-violet-400/80">{prov.rtf}</span>
                </div>
                <div className="glass-inner p-2.5 rounded-lg">
                  <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block">GPU VRAM</span>
                  <span className="text-sm font-bold font-mono text-amber-400/70">{prov.gpuVram}</span>
                </div>
                <div className="glass-inner p-2.5 rounded-lg">
                  <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block">Priority</span>
                  <span className="text-sm font-bold text-white/50">P{prov.priority}</span>
                </div>
              </div>

              {/* Capabilities */}
              <div className="mb-3">
                <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block mb-1.5">Capabilities</span>
                <div className="flex gap-1.5">
                  {prov.capabilities.map((cap) => (
                    <span key={cap} className="text-[9px] px-2 py-0.5 bg-cyan-500/[0.08] text-cyan-400/60 rounded-md border border-cyan-500/10 font-semibold">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div className="mb-3">
                <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block mb-1.5">Languages</span>
                <div className="flex flex-wrap gap-1">
                  {prov.languages.map((lang) => (
                    <span key={lang} className="text-[9px] px-1.5 py-0.5 bg-white/[0.03] text-white/30 rounded border border-white/[0.04]">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Routing */}
              <div className="pt-3 border-t border-white/[0.04]">
                <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold block mb-1">Routing Decision</span>
                <p className="text-[10px] text-white/25 leading-relaxed">{prov.routingReason}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Routing Log */}
      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400/50" /> Routing Decision Log
        </h2>
        <div className="space-y-1.5 stagger-children">
          {routingLog.map((entry, idx) => (
            <div key={idx} className="flex items-center gap-4 py-2.5 px-3 glass-inner rounded-xl hover:bg-white/[0.03] transition-all">
              <span className="text-[10px] font-mono text-white/15 w-16 shrink-0">{entry.time}</span>
              <span className="text-[11px] font-bold text-cyan-400/70 w-28 shrink-0">{entry.provider}</span>
              <span className="text-[11px] text-white/25 flex-1">{entry.reason}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
