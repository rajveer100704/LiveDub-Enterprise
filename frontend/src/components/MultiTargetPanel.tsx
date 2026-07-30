"use client";

import React from "react";
import { Check, Layers } from "lucide-react";
import { LanguageOption } from "./LanguageSelector";

interface MultiTargetPanelProps {
  languages: LanguageOption[];
  selectedTargets: string[];
  onToggleTarget: (code: string) => void;
  isEnabled: boolean;
  onToggleEnabled: (enabled: boolean) => void;
}

export default function MultiTargetPanel({
  languages,
  selectedTargets,
  onToggleTarget,
  isEnabled,
  onToggleEnabled,
}: MultiTargetPanelProps) {
  return (
    <div className="bg-surface-2/60 backdrop-blur-xl border border-white/[0.06] rounded-2xl p-4 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-white tracking-tight">
            Multi-Target Fan-Out Mode (1 → N)
          </span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={(e) => onToggleEnabled(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
        </label>
      </div>

      {isEnabled && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-2 border-t border-white/[0.04]">
          {languages.map((lang) => {
            const isSelected = selectedTargets.includes(lang.code);
            const status = isSelected
              ? selectedTargets[0] === lang.code
                ? "live"
                : "queued"
              : "inactive";

            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onToggleTarget(lang.code)}
                className={`px-2.5 py-2 rounded-xl border text-left flex items-center justify-between transition-all ${
                  isSelected
                    ? "bg-cyan-500/10 border-cyan-500/30 text-white"
                    : "bg-black/20 border-white/[0.04] text-white/40 hover:text-white/70"
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="text-base flex-shrink-0">{lang.flag}</span>
                  <div className="truncate">
                    <div className="text-xs font-semibold truncate">{lang.name}</div>
                    <div className="text-[9px] font-mono text-white/30">
                      {lang.code.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {status === "live" && (
                    <span
                      title="Active Live Stream"
                      className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span> Live
                    </span>
                  )}
                  {status === "queued" && (
                    <span
                      title="Queued Fan-out Stream"
                      className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    >
                      Queued
                    </span>
                  )}
                  {status === "inactive" && (
                    <div className="w-4 h-4 rounded-md border border-white/10 flex items-center justify-center">
                      <Check className="w-3 h-3 text-transparent" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
