"use client";

import React from "react";
import { Mic, Sparkles, User, Cpu, Volume2 } from "lucide-react";

export interface VoiceProfileOption {
  id: string;
  name: string;
  icon: string;
}

interface VoiceProfileSelectorProps {
  selectedProfile: string;
  onSelectProfile: (id: string) => void;
}

const defaultProfiles: VoiceProfileOption[] = [
  { id: "natural_female", name: "Natural Female", icon: "female" },
  { id: "natural_male", name: "Natural Male", icon: "male" },
  { id: "clone_speaker", name: "Clone Speaker", icon: "sparkles" },
  { id: "custom", name: "Custom Voice", icon: "user" },
  { id: "provider_default", name: "Provider Default", icon: "cpu" },
];

export default function VoiceProfileSelector({
  selectedProfile,
  onSelectProfile,
}: VoiceProfileSelectorProps) {
  const getIcon = (id: string) => {
    switch (id) {
      case "clone_speaker":
        return <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
      case "custom":
        return <User className="w-3.5 h-3.5 text-violet-400" />;
      case "provider_default":
        return <Cpu className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Volume2 className="w-3.5 h-3.5 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-1.5">
      <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider block">
        Voice Profile
      </span>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {defaultProfiles.map((p) => {
          const isSelected = selectedProfile === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProfile(p.id)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                isSelected
                  ? "bg-cyan-500/20 border-cyan-500/40 text-white shadow-lg shadow-cyan-500/10"
                  : "bg-black/30 border-white/[0.06] text-white/50 hover:text-white/80 hover:border-white/20"
              }`}
            >
              {getIcon(p.id)}
              <span className="truncate">{p.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
