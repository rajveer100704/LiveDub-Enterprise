"use client";

import React from "react";
import Link from "next/link";
import {
  Radio,
  ArrowRight,
  Users,
  Timer,
  Gauge,
  TrendingUp,
  Cpu,
  Wifi,
  Clock,
  Sparkles,
} from "lucide-react";

const recentSessions = [
  { id: "sess_001", lang: "Hindi → English", duration: "4m 32s", chunks: 142, wer: "4.8%", rtf: "0.31", status: "Completed", time: "19:26" },
  { id: "sess_002", lang: "Tamil → English", duration: "2m 18s", chunks: 76, wer: "5.2%", rtf: "0.34", status: "Active", time: "19:30" },
  { id: "sess_003", lang: "Telugu → English", duration: "6m 45s", chunks: 218, wer: "4.5%", rtf: "0.29", status: "Completed", time: "19:45" },
  { id: "sess_004", lang: "Marathi → English", duration: "3m 12s", chunks: 102, wer: "5.0%", rtf: "0.32", status: "Completed", time: "20:10" },
];

const pipelineSteps = [
  { name: "Mic Capture", latency: "2ms", color: "text-slate-400" },
  { name: "Silero VAD", latency: "5ms", color: "text-cyan-400" },
  { name: "Seamless ASR", latency: "28ms", color: "text-indigo-400" },
  { name: "Translation", latency: "18ms", color: "text-violet-400" },
  { name: "CosyVoice TTS", latency: "22ms", color: "text-emerald-400" },
  { name: "WebRTC Out", latency: "8ms", color: "text-amber-400" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-white/90 tracking-tight">Dashboard</h1>
          <p className="text-sm text-white/25 mt-0.5">System monitoring & session overview</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-cyan-400/80 bg-cyan-500/[0.06] border border-cyan-500/15 hover:bg-cyan-500/10 transition-all"
        >
          <Radio className="w-4 h-4" />
          Open Live Studio
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Metric Grid */}
      <div className="grid grid-cols-6 gap-3 stagger-children">
        {[
          { label: "Active Sessions", value: "2", icon: Users, color: "text-emerald-400", trend: "↑ 1 new" },
          { label: "E2E Latency", value: "83ms", icon: Timer, color: "text-cyan-400", trend: "↓ 12ms" },
          { label: "Real-Time Factor", value: "0.31", icon: Gauge, color: "text-violet-400", trend: "→ Stable" },
          { label: "Word Error Rate", value: "4.8%", icon: TrendingUp, color: "text-emerald-400", trend: "↓ 0.3%" },
          { label: "GPU Utilization", value: "67%", icon: Cpu, color: "text-amber-400", trend: "RTX 4090" },
          { label: "Provider", value: "Seamless", icon: Wifi, color: "text-blue-400", trend: "P1 Active" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="metric-stat group">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-white/20 uppercase tracking-wider font-semibold">{m.label}</span>
                <Icon className={`w-3.5 h-3.5 ${m.color} opacity-40 group-hover:opacity-70 transition-opacity`} />
              </div>
              <span className={`text-xl font-bold font-mono tracking-tight ${m.color}`}>{m.value}</span>
              <span className="text-[10px] text-white/15 font-medium">{m.trend}</span>
            </div>
          );
        })}
      </div>

      {/* Pipeline + Quality */}
      <div className="grid grid-cols-12 gap-4">
        {/* Pipeline */}
        <div className="col-span-8 glass p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white/50 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400/50" />
              Pipeline Performance
            </h2>
            <span className="text-xs text-white/20 font-mono">Total: <strong className="text-cyan-400">83ms</strong></span>
          </div>
          <div className="space-y-2">
            {pipelineSteps.map((step) => {
              const ms = parseInt(step.latency);
              const pct = (ms / 83) * 100;
              return (
                <div key={step.name} className="flex items-center gap-3">
                  <span className="text-[11px] text-white/30 w-24 font-medium">{step.name}</span>
                  <div className="flex-1 h-6 bg-white/[0.02] rounded-lg overflow-hidden relative">
                    <div
                      className="h-full rounded-lg transition-all duration-1000 ease-out relative overflow-hidden"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, rgba(34,211,238,0.15), rgba(34,211,238,0.3))`,
                      }}
                    >
                      <div className="absolute inset-0 animate-shimmer" />
                    </div>
                  </div>
                  <span className={`text-[11px] font-mono font-bold w-12 text-right ${step.color}`}>{step.latency}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quality */}
        <div className="col-span-4 glass p-5 rounded-2xl">
          <h2 className="text-sm font-bold text-white/50 mb-4">Quality Summary</h2>
          <div className="space-y-3">
            {[
              { label: "WER", value: "4.8%", sub: "Word Error Rate", color: "text-emerald-400" },
              { label: "CER", value: "2.9%", sub: "Character Error Rate", color: "text-cyan-400" },
              { label: "Speaker Sim", value: "96.4%", sub: "ECAPA-TDNN Cosine", color: "text-violet-400" },
              { label: "MOS", value: "4.35", sub: "Mean Opinion Score", color: "text-amber-400" },
            ].map((m) => (
              <div key={m.label} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
                <div>
                  <span className="text-xs font-semibold text-white/40">{m.label}</span>
                  <span className="text-[9px] text-white/15 block">{m.sub}</span>
                </div>
                <span className={`text-lg font-bold font-mono ${m.color}`}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sessions */}
      <div className="glass p-5 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white/50">Recent Sessions</h2>
          <Link href="/sessions" className="text-[11px] text-cyan-400/60 hover:text-cyan-400 font-semibold transition-colors">View all →</Link>
        </div>
        <div className="space-y-2 stagger-children">
          {recentSessions.map((sess) => (
            <div key={sess.id} className="flex items-center justify-between p-3.5 glass-inner rounded-xl hover:bg-white/[0.03] transition-all group">
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${sess.status === "Active" ? "bg-emerald-400 animate-pulse" : "bg-white/10"}`} />
                <div>
                  <span className="text-sm font-semibold text-white/70 group-hover:text-white/90 transition-colors">{sess.lang}</span>
                  <span className="text-[10px] text-white/15 ml-2 font-mono">{sess.id}</span>
                </div>
              </div>
              <div className="flex items-center gap-6 text-[11px]">
                <span className="text-white/20 flex items-center gap-1"><Clock className="w-3 h-3" /> {sess.duration}</span>
                <span className="text-white/20 font-mono">{sess.chunks} chunks</span>
                <span className="text-cyan-400/60 font-mono font-semibold w-12 text-right">{sess.wer}</span>
                <span className="text-violet-400/60 font-mono font-semibold w-8 text-right">{sess.rtf}</span>
                <span className={`font-semibold w-20 text-right ${sess.status === "Active" ? "text-emerald-400/80" : "text-white/15"}`}>{sess.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
