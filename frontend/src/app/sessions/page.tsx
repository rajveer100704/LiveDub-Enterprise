"use client";

import React, { useState } from "react";
import { Shield, Play, Download, Clock, Languages, Activity } from "lucide-react";

interface SessionRecord {
  id: string;
  room: string;
  sourceLang: string;
  targetLang: string;
  mode: string;
  duration: string;
  chunks: number;
  avgLatency: string;
  status: string;
  timestamp: string;
}

const mockSessions: SessionRecord[] = [
  {
    id: "sess_live_9921",
    room: "room_enterprise_01",
    sourceLang: "Hindi (🇮🇳)",
    targetLang: "English (🇬🇧)",
    mode: "Conversation",
    duration: "4m 12s",
    chunks: 23,
    avgLatency: "219.6 ms",
    status: "Completed",
    timestamp: "2026-07-29 19:26:01",
  },
  {
    id: "sess_live_9922",
    room: "room_enterprise_02",
    sourceLang: "Hindi (🇮🇳)",
    targetLang: "Tamil (🇮🇳)",
    mode: "Conference",
    duration: "3m 45s",
    chunks: 19,
    avgLatency: "218.4 ms",
    status: "Completed",
    timestamp: "2026-07-29 19:35:10",
  },
  {
    id: "sess_live_9923",
    room: "room_demo_03",
    sourceLang: "English (🇬🇧)",
    targetLang: "Telugu (🇮🇳)",
    mode: "Live Meeting",
    duration: "6m 10s",
    chunks: 35,
    avgLatency: "225.1 ms",
    status: "Active",
    timestamp: "2026-07-29 19:42:00",
  },
];

export default function SessionsPage() {
  const [activeExportMenu, setActiveExportMenu] = useState<string | null>(null);

  const handleExport = (sessionId: string, format: string) => {
    setActiveExportMenu(null);
    window.open(`http://localhost:8000/session/${sessionId}/export?format=${format}`, "_blank");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between bg-surface-1/90 backdrop-blur-2xl border border-white/[0.06] rounded-3xl p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 border border-violet-500/30 flex items-center justify-center">
            <Shield className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Session History & Replay</h1>
            <p className="text-xs text-white/40">
              Audit log, event traces, multi-format export, and 1:1 timeline replay
            </p>
          </div>
        </div>
      </div>

      {/* Session Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockSessions.map((session) => (
          <div
            key={session.id}
            className="bg-surface-1/80 backdrop-blur-xl border border-white/[0.06] rounded-3xl p-5 space-y-4 shadow-xl hover:border-white/20 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400">{session.id}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  session.status === "Active"
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : "bg-white/5 text-white/40 border-white/10"
                }`}
              >
                {session.status}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-white/70">
                <span className="text-white/40">Direction</span>
                <span className="font-semibold text-white">
                  {session.sourceLang} → {session.targetLang}
                </span>
              </div>
              <div className="flex justify-between text-white/70">
                <span className="text-white/40">Mode</span>
                <span className="font-semibold text-cyan-400">{session.mode}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span className="text-white/40">Duration</span>
                <span className="font-mono text-white/90">{session.duration}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span className="text-white/40">Avg Latency</span>
                <span className="font-mono text-emerald-400">{session.avgLatency}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between gap-2">
              <a
                href={`/replay/${session.id}`}
                className="flex-1 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-cyan-500/20 transition-all"
              >
                <Play className="w-3.5 h-3.5" /> Replay
              </a>

              {/* Export Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setActiveExportMenu(activeExportMenu === session.id ? null : session.id)
                  }
                  className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Export ▾
                </button>

                {activeExportMenu === session.id && (
                  <div className="absolute right-0 bottom-10 w-44 bg-slate-900 border border-white/10 rounded-xl shadow-2xl py-1 z-50">
                    <button
                      type="button"
                      onClick={() => handleExport(session.id, "json")}
                      className="w-full px-3 py-1.5 text-left text-xs text-white/80 hover:bg-white/10"
                    >
                      📄 Session JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport(session.id, "md")}
                      className="w-full px-3 py-1.5 text-left text-xs text-white/80 hover:bg-white/10"
                    >
                      📝 Transcript (.md)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport(session.id, "metrics")}
                      className="w-full px-3 py-1.5 text-left text-xs text-white/80 hover:bg-white/10"
                    >
                      📊 Metrics (.json)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport(session.id, "trace")}
                      className="w-full px-3 py-1.5 text-left text-xs text-white/80 hover:bg-white/10"
                    >
                      🔍 Trace (.json)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
