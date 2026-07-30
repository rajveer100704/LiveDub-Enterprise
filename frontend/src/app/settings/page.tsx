"use client";

import React from "react";
import { Settings, Info, Shield } from "lucide-react";

const systemInfo = [
  { label: "Platform", value: "LiveDub Enterprise v1.0.0" },
  { label: "Architecture", value: "LiveKit Agent Server + Supervisor + Tasks" },
  { label: "ASR / S2ST", value: "Meta SeamlessM4T v2" },
  { label: "Voice Clone", value: "CosyVoice2-300M Streaming" },
  { label: "Turn Detector", value: "Silero VAD v5 (200ms sliding window)" },
  { label: "Speaker Embedding", value: "ECAPA-TDNN cosine similarity" },
  { label: "Orchestration", value: "LiveKit Agents SDK" },
  { label: "Control Plane", value: "FastAPI + Uvicorn" },
  { label: "Frontend", value: "Next.js 15 + TypeScript + Tailwind CSS" },
  { label: "Tracing", value: "OpenTelemetry + Jaeger OTLP" },
  { label: "Metrics", value: "Prometheus + Grafana" },
  { label: "Deployment", value: "Docker Compose (6 containers)" },
];

export default function SettingsPage() {
  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <Settings className="w-5 h-5 text-white/30" />
          <h1 className="text-xl font-extrabold text-white/90 tracking-tight">Settings</h1>
        </div>
        <p className="text-sm text-white/25">Platform configuration & environment details</p>
      </div>

      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400/50" /> System Information
        </h2>
        <div className="grid grid-cols-2 gap-2 stagger-children">
          {systemInfo.map((item) => (
            <div key={item.label} className="flex justify-between py-3 px-4 glass-inner rounded-xl hover:bg-white/[0.03] transition-all">
              <span className="text-xs text-white/20">{item.label}</span>
              <span className="text-xs font-semibold text-white/50 text-right">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400/50" /> API Configuration
        </h2>
        <div className="space-y-2">
          {[
            { label: "WebSocket", value: "ws://localhost:8000/ws/live", desc: "Live audio streaming endpoint" },
            { label: "Health Check", value: "GET /health", desc: "System health & provider status" },
            { label: "Evaluate", value: "POST /evaluate", desc: "Quality evaluation harness" },
            { label: "Dubbing", value: "POST /dub", desc: "File-based dubbing job" },
          ].map((api) => (
            <div key={api.label} className="flex items-center gap-4 py-3 px-4 glass-inner rounded-xl">
              <span className="text-[11px] font-bold text-cyan-400/50 w-24">{api.label}</span>
              <span className="text-[11px] font-mono text-white/30 flex-1">{api.value}</span>
              <span className="text-[10px] text-white/15">{api.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
