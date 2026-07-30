"use client";

import React from "react";
import { GitBranch, Cpu, MemoryStick, HardDrive, Server, ExternalLink } from "lucide-react";

const containers = [
  { name: "livedub-gateway", image: "FastAPI Control Plane", cpu: "1.2%", ram: "142 MB", status: "healthy" },
  { name: "livekit-server", image: "LiveKit Server", cpu: "2.1%", ram: "85 MB", status: "healthy" },
  { name: "redis", image: "Redis Streams", cpu: "0.4%", ram: "18 MB", status: "healthy" },
  { name: "jaeger", image: "OTLP Jaeger Collector", cpu: "1.1%", ram: "64 MB", status: "healthy" },
  { name: "prometheus", image: "Prometheus Scraper", cpu: "0.8%", ram: "42 MB", status: "healthy" },
  { name: "grafana", image: "Grafana Dashboard", cpu: "1.5%", ram: "95 MB", status: "healthy" },
];

const endpoints = [
  { label: "Jaeger Tracing", url: "http://localhost:16686", desc: "Distributed trace waterfall & span analysis" },
  { label: "Grafana Dashboard", url: "http://localhost:3001", desc: "Prometheus metrics & RTF gauges" },
  { label: "FastAPI Docs", url: "http://localhost:8000/docs", desc: "Control plane API (Swagger)" },
  { label: "Prometheus", url: "http://localhost:9090", desc: "Raw metrics query interface" },
];

export default function ObservabilityPage() {
  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <GitBranch className="w-5 h-5 text-emerald-400/60" />
          <h1 className="text-xl font-extrabold text-white/90 tracking-tight">Observability</h1>
        </div>
        <p className="text-sm text-white/25">OpenTelemetry tracing, Prometheus metrics, container health</p>
      </div>

      {/* System Gauges */}
      <div className="grid grid-cols-4 gap-3 stagger-children">
        {[
          { label: "CPU Total", value: "7.1%", icon: Cpu, color: "text-cyan-400" },
          { label: "RAM Total", value: "446 MB", icon: MemoryStick, color: "text-violet-400" },
          { label: "GPU VRAM", value: "2.5 GB", icon: HardDrive, color: "text-amber-400" },
          { label: "Containers", value: "6/6", icon: Server, color: "text-emerald-400" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="glass p-5 rounded-2xl group hover:border-white/[0.1] transition-all">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold">{m.label}</span>
                <Icon className={`w-4 h-4 ${m.color} opacity-30 group-hover:opacity-60 transition-opacity`} />
              </div>
              <span className={`text-2xl font-bold font-mono tracking-tight ${m.color}`}>{m.value}</span>
            </div>
          );
        })}
      </div>

      {/* Container Health */}
      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400/50" /> Docker Container Health
        </h2>
        <div className="space-y-1.5 stagger-children">
          {containers.map((c) => (
            <div key={c.name} className="flex items-center gap-4 py-3 px-4 glass-inner rounded-xl hover:bg-white/[0.03] transition-all">
              <div className="relative shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 block" />
                <span className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-20" />
              </div>
              <span className="text-xs font-mono text-cyan-400/60 w-36">{c.name}</span>
              <span className="text-[11px] text-white/25 flex-1">{c.image}</span>
              <span className="text-[11px] font-mono text-cyan-400/50 w-16 text-right">{c.cpu}</span>
              <span className="text-[11px] font-mono text-violet-400/50 w-20 text-right">{c.ram}</span>
              <span className="text-[10px] font-semibold text-emerald-400/50 w-16 text-right">Healthy</span>
            </div>
          ))}
        </div>
      </div>

      {/* Endpoints */}
      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4">Service Endpoints</h2>
        <div className="grid grid-cols-2 gap-3 stagger-children">
          {endpoints.map((ep) => (
            <a
              key={ep.label}
              href={ep.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 glass-inner rounded-xl hover:bg-white/[0.04] hover:border-cyan-500/15 transition-all group"
            >
              <div>
                <span className="text-sm font-semibold text-white/50 group-hover:text-white/70 transition-colors">{ep.label}</span>
                <p className="text-[10px] text-white/15 mt-0.5">{ep.desc}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-white/10 group-hover:text-cyan-400/50 transition-colors" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
