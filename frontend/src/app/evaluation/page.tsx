"use client";

import React from "react";
import { Activity, TrendingUp } from "lucide-react";

const metrics = [
  { label: "WER", value: "4.8%", desc: "Word Error Rate", color: "text-emerald-400", sub: "Lower is better" },
  { label: "CER", value: "2.9%", desc: "Character Error Rate", color: "text-cyan-400", sub: "Lower is better" },
  { label: "BLEU", value: "92.5", desc: "Bilingual Evaluation", color: "text-violet-400", sub: "Higher is better" },
  { label: "COMET", value: "0.94", desc: "Cross-lingual Metric", color: "text-amber-400", sub: "Higher is better" },
  { label: "chrF", value: "0.91", desc: "Char n-gram F-score", color: "text-rose-400", sub: "Higher is better" },
  { label: "Speaker Sim", value: "96.4%", desc: "ECAPA-TDNN Cosine", color: "text-blue-400", sub: "Higher is better" },
  { label: "MOS", value: "4.35", desc: "Mean Opinion Score", color: "text-emerald-400", sub: "Max 5.0" },
  { label: "RTF", value: "0.31", desc: "Real-Time Factor", color: "text-cyan-400", sub: "Lower is faster" },
];

const history = [
  { session: "sess_001", lang: "hi → en", wer: "4.8%", cer: "2.9%", bleu: "92.5", spkSim: "96.4%", rtf: "0.31", time: "19:26" },
  { session: "sess_002", lang: "ta → en", wer: "5.2%", cer: "3.1%", bleu: "91.2", spkSim: "95.8%", rtf: "0.34", time: "19:30" },
  { session: "sess_003", lang: "te → en", wer: "4.5%", cer: "2.7%", bleu: "93.1", spkSim: "96.9%", rtf: "0.29", time: "19:45" },
];

export default function EvaluationPage() {
  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <Activity className="w-5 h-5 text-emerald-400/60" />
          <h1 className="text-xl font-extrabold text-white/90 tracking-tight">Evaluation Dashboard</h1>
        </div>
        <p className="text-sm text-white/25">Automated quality & operational metric harness</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-4 gap-3 stagger-children">
        {metrics.map((m) => (
          <div key={m.label} className="glass p-5 rounded-2xl group hover:border-white/[0.1] transition-all duration-300">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] text-white/15 uppercase tracking-wider font-semibold">{m.label}</span>
            </div>
            <span className={`text-3xl font-bold font-mono tracking-tight ${m.color} block mb-1`}>{m.value}</span>
            <span className="text-[11px] text-white/25 block">{m.desc}</span>
            <span className="text-[9px] text-white/10 mt-1 block">{m.sub}</span>
          </div>
        ))}
      </div>

      {/* History */}
      <div className="glass p-5 rounded-2xl">
        <h2 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-cyan-400/50" /> Evaluation History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[9px] text-white/15 uppercase tracking-wider border-b border-white/[0.04]">
                <th className="text-left py-3 pr-4">Session</th>
                <th className="text-left py-3 px-3">Languages</th>
                <th className="text-right py-3 px-3">WER</th>
                <th className="text-right py-3 px-3">CER</th>
                <th className="text-right py-3 px-3">BLEU</th>
                <th className="text-right py-3 px-3">Speaker Sim</th>
                <th className="text-right py-3 px-3">RTF</th>
                <th className="text-right py-3 pl-3">Time</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row) => (
                <tr key={row.session} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 pr-4 font-mono text-xs text-cyan-400/50">{row.session}</td>
                  <td className="py-3 px-3 text-white/40 text-xs">{row.lang}</td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-400/70 text-xs">{row.wer}</td>
                  <td className="py-3 px-3 text-right font-mono text-cyan-400/70 text-xs">{row.cer}</td>
                  <td className="py-3 px-3 text-right font-mono text-violet-400/70 text-xs">{row.bleu}</td>
                  <td className="py-3 px-3 text-right font-mono text-blue-400/70 text-xs">{row.spkSim}</td>
                  <td className="py-3 px-3 text-right font-mono text-amber-400/70 text-xs">{row.rtf}</td>
                  <td className="py-3 pl-3 text-right font-mono text-white/15 text-xs">{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
