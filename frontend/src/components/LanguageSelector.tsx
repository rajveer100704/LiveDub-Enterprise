"use client";

import React from "react";
import { ArrowRightLeft, Sparkles, AlertCircle } from "lucide-react";

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
  bcp47: string;
  script: string;
}

interface LanguageSelectorProps {
  languages: LanguageOption[];
  sourceMode: "auto" | "manual";
  sourceLang: string;
  targetLang: string;
  detectedLang?: string;
  onSourceModeChange: (mode: "auto" | "manual") => void;
  onSourceLangChange: (code: string) => void;
  onTargetLangChange: (code: string) => void;
  onSwapLanguages: () => void;
}

export default function LanguageSelector({
  languages,
  sourceMode,
  sourceLang,
  targetLang,
  detectedLang = "hi",
  onSourceModeChange,
  onSourceLangChange,
  onTargetLangChange,
  onSwapLanguages,
}: LanguageSelectorProps) {
  const isSameLang =
    (sourceMode === "manual" && sourceLang === targetLang) ||
    (sourceMode === "auto" && detectedLang === targetLang);

  const detectedInfo = languages.find((l) => l.code === detectedLang) || {
    flag: "🇮🇳",
    name: "Hindi",
  };

  return (
    <div className="bg-surface-2/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-2xl">
      <div className="flex flex-col md:flex-row items-center gap-4">
        {/* Source Language Section */}
        <div className="flex-1 w-full space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
              Source Language
            </span>
            <div className="flex bg-black/40 p-0.5 rounded-lg border border-white/[0.06]">
              <button
                type="button"
                onClick={() => onSourceModeChange("auto")}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all flex items-center gap-1 ${
                  sourceMode === "auto"
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                <Sparkles className="w-3 h-3" /> Auto Detect
              </button>
              <button
                type="button"
                onClick={() => onSourceModeChange("manual")}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all ${
                  sourceMode === "manual"
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                Manual
              </button>
            </div>
          </div>

          {sourceMode === "auto" ? (
            <div className="h-10 px-3.5 bg-black/30 border border-cyan-500/20 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{detectedInfo.flag}</span>
                <span className="text-xs font-semibold text-white">
                  {detectedInfo.name}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-mono">
                  {detectedLang.toUpperCase()}
                </span>
              </div>
              <span className="text-[10px] font-medium text-cyan-400/70 animate-pulse flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> Detected
              </span>
            </div>
          ) : (
            <select
              value={sourceLang}
              onChange={(e) => onSourceLangChange(e.target.value)}
              className="w-full h-10 px-3 bg-black/40 border border-white/10 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-cyan-500/50"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                  {l.flag} {l.name} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Swap Button */}
        <div className="pt-5 md:pt-4">
          <button
            type="button"
            onClick={onSwapLanguages}
            title="Swap source and target languages"
            className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 hover:border-cyan-500/50 text-white/70 hover:text-cyan-400 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Target Language Section */}
        <div className="flex-1 w-full space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
              Target Language
            </span>
            <span className="text-[10px] text-white/30 font-mono">Primary Output</span>
          </div>

          <select
            value={targetLang}
            onChange={(e) => onTargetLangChange(e.target.value)}
            className="w-full h-10 px-3 bg-black/40 border border-white/10 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-cyan-500/50"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                {l.flag} {l.name} ({l.code.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Identity Pair Warning */}
      {isSameLang && (
        <div className="mt-3 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-2 text-amber-400 text-[11px]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            Source and Target are identical. Translation skipped unless using Accessibility Mode.
          </span>
        </div>
      )}
    </div>
  );
}
