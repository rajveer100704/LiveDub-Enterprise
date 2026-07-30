"use client";

import React from "react";
import { BarChart3, Timer, Zap, Cpu } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, LineChart, Line, Legend, Cell,
} from "recharts";

const providerData = [
  { name: "MockProvider", min: 102.1, avg: 109.1, p95: 116.0, p99: 116.2, max: 118.5, stdDev: 4.2, rtf: 0.545 },
  { name: "SeamlessM4T", min: 152.0, avg: 154.8, p95: 156.1, p99: 158.4, max: 160.2, stdDev: 2.1, rtf: 0.774 },
  { name: "CosyVoice2", min: 120.4, avg: 124.6, p95: 126.4, p99: 128.1, max: 130.0, stdDev: 2.8, rtf: 0.623 },
];

const concurrencyData = [
  { sessions: 1, throughput: 1.76, avgLatency: 113.3 },
  { sessions: 5, throughput: 9.73, avgLatency: 20.5 },
  { sessions: 10, throughput: 19.32, avgLatency: 10.3 },
  { sessions: 25, throughput: 44.98, avgLatency: 4.4 },
  { sessions: 50, throughput: 95.07, avgLatency: 2.1 },
];

const latencyDist = [
  { bucket: "100-105", mock: 6, seamless: 0, cosyvoice: 0 },
  { bucket: "105-110", mock: 8, seamless: 0, cosyvoice: 0 },
  { bucket: "110-115", mock: 4, seamless: 0, cosyvoice: 0 },
  { bucket: "115-120", mock: 2, seamless: 0, cosyvoice: 2 },
  { bucket: "120-125", mock: 0, seamless: 0, cosyvoice: 8 },
  { bucket: "125-130", mock: 0, seamless: 0, cosyvoice: 8 },
  { bucket: "130-135", mock: 0, seamless: 0, cosyvoice: 2 },
  { bucket: "150-155", mock: 0, seamless: 6, cosyvoice: 0 },
  { bucket: "155-160", mock: 0, seamless: 12, cosyvoice: 0 },
  { bucket: "160-165", mock: 0, seamless: 2, cosyvoice: 0 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-2/95 backdrop-blur-xl border border-white/[0.08] rounded-xl p-3 shadow-2xl">
      <p className="text-[11px] font-bold text-white/70 mb-1.5">{label}</p>
      {payload.map((e: any, i: number) => (
        <p key={i} className="text-[10px] text-white/40 flex justify-between gap-4">
          <span style={{ color: e.color }}>{e.name}</span>
          <span className="font-mono font-bold text-white/70">{e.value}</span>
        </p>
      ))}
    </div>
  );
};

const rtfColors = ["#22d3ee", "#a78bfa", "#34d399"];

export default function BenchmarksPage() {
  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <BarChart3 className="w-5 h-5 text-cyan-400/60" />
          <h1 className="text-xl font-extrabold text-white/90 tracking-tight">Performance Benchmarks</h1>
        </div>
        <p className="text-sm text-white/25">Hindi → English • 200ms Audio Chunk • NVIDIA RTX 4090</p>
      </div>

      {/* Provider Table */}
      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
          <Timer className="w-4 h-4 text-cyan-400/50" /> Provider Latency Distribution
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[9px] text-white/20 uppercase tracking-wider border-b border-white/[0.04]">
                <th className="text-left py-3 pr-4">Provider</th>
                <th className="text-right py-3 px-3">Min</th>
                <th className="text-right py-3 px-3">Mean</th>
                <th className="text-right py-3 px-3">P95</th>
                <th className="text-right py-3 px-3">P99</th>
                <th className="text-right py-3 px-3">Max</th>
                <th className="text-right py-3 px-3">StdDev</th>
                <th className="text-right py-3 pl-3">RTF</th>
              </tr>
            </thead>
            <tbody>
              {providerData.map((p) => (
                <tr key={p.name} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 pr-4 font-semibold text-white/60">{p.name}</td>
                  <td className="py-3 px-3 text-right font-mono text-white/25 text-xs">{p.min}ms</td>
                  <td className="py-3 px-3 text-right font-mono text-cyan-400/80 font-bold text-xs">{p.avg}ms</td>
                  <td className="py-3 px-3 text-right font-mono text-amber-400/70 text-xs">{p.p95}ms</td>
                  <td className="py-3 px-3 text-right font-mono text-rose-400/70 text-xs">{p.p99}ms</td>
                  <td className="py-3 px-3 text-right font-mono text-white/20 text-xs">{p.max}ms</td>
                  <td className="py-3 px-3 text-right font-mono text-white/15 text-xs">±{p.stdDev}</td>
                  <td className="py-3 pl-3 text-right font-mono font-bold text-violet-400/80 text-xs">{p.rtf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass p-5 rounded-2xl">
          <h3 className="text-sm font-bold text-white/50 mb-4">Latency Distribution (ms)</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyDist} barGap={1}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="bucket" tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "10px", color: "rgba(255,255,255,0.3)" }} />
                <Bar dataKey="mock" name="MockProvider" fill="#22d3ee" radius={[3, 3, 0, 0]} fillOpacity={0.7} />
                <Bar dataKey="seamless" name="SeamlessM4T" fill="#a78bfa" radius={[3, 3, 0, 0]} fillOpacity={0.7} />
                <Bar dataKey="cosyvoice" name="CosyVoice2" fill="#34d399" radius={[3, 3, 0, 0]} fillOpacity={0.7} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl">
          <h3 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400/50" /> Concurrent Session Scaling
          </h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={concurrencyData}>
                <defs>
                  <linearGradient id="tGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="sessions" tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="throughput" name="Throughput (×RT)" stroke="#22d3ee" fill="url(#tGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl">
          <h3 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-violet-400/50" /> Real-Time Factor by Provider
          </h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerData} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis type="number" domain={[0, 1]} tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <YAxis dataKey="name" type="category" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} width={100} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="rtf" name="RTF" radius={[0, 6, 6, 0]}>
                  {providerData.map((_, i) => (
                    <Cell key={i} fill={rtfColors[i]} fillOpacity={0.6} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl">
          <h3 className="text-sm font-bold text-white/50 mb-4">Batch Time vs Avg Latency at Scale</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={concurrencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="sessions" tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 9 }} axisLine={{ stroke: "rgba(255,255,255,0.04)" }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "10px", color: "rgba(255,255,255,0.3)" }} />
                <Line type="monotone" dataKey="throughput" name="Throughput" stroke="#22d3ee" strokeWidth={2} dot={{ r: 3, fill: "#22d3ee" }} />
                <Line type="monotone" dataKey="avgLatency" name="Avg Latency (ms)" stroke="#fb7185" strokeWidth={2} dot={{ r: 3, fill: "#fb7185" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
