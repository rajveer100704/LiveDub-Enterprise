"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Mic,
  MicOff,
  Radio,
  Ear,
  Brain,
  MessageSquare,
  Volume2,
  Sparkles,
  Download,
  Play,
  Layers,
  Activity,
  Cpu,
} from "lucide-react";

import LanguageSelector, { LanguageOption } from "@/components/LanguageSelector";
import MultiTargetPanel from "@/components/MultiTargetPanel";
import VoiceProfileSelector from "@/components/VoiceProfileSelector";
import SessionModeSelector from "@/components/SessionModeSelector";
import ReplayViewer from "@/components/ReplayViewer";

/* ─── Agent States ─── */
const agentStates = [
  { id: "listening", label: "Listening", icon: Ear, color: "cyan" },
  { id: "thinking", label: "Thinking", icon: Brain, color: "violet" },
  { id: "translating", label: "Translating", icon: MessageSquare, color: "blue" },
  { id: "speaking", label: "Speaking", icon: Volume2, color: "emerald" },
];

/* ─── Pipeline Steps ─── */
const pipelineSteps = [
  { name: "Mic Capture", detail: "48kHz PCM", latency: 2, color: "#94a3b8" },
  { name: "Silero VAD", detail: "200ms Window", latency: 5, color: "#22d3ee" },
  { name: "Seamless ASR", detail: "Indic Tokenizer", latency: 28, color: "#818cf8" },
  { name: "Translation", detail: "NLLB / Seamless", latency: 18, color: "#a78bfa" },
  { name: "CosyVoice TTS", detail: "24kHz Synth", latency: 22, color: "#34d399" },
  { name: "WebRTC Out", detail: "Track Delivery", latency: 8, color: "#fbbf24" },
];

/* ─── Live Waveform Canvas Component ─── */
function LiveWaveform({ isActive }: { isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bars = 64;
    const barWidth = (w / bars) * 0.7;
    const gap = (w / bars) * 0.3;
    const time = Date.now() / 1000;

    for (let i = 0; i < bars; i++) {
      const x = i * (barWidth + gap);
      const center = bars / 2;
      const dist = Math.abs(i - center) / center;

      let barH;
      if (isActive) {
        const wave1 = Math.sin(time * 6 + i * 0.3) * 0.4 + 0.5;
        const wave2 = Math.cos(time * 4 - i * 0.2) * 0.3 + 0.5;
        const env = 1 - dist * dist;
        barH = Math.max(4, (wave1 * 0.6 + wave2 * 0.4) * env * (h * 0.85));
      } else {
        barH = 3 + Math.sin(time * 2 + i * 0.1) * 1.5;
      }

      const gradient = ctx.createLinearGradient(0, h / 2 - barH / 2, 0, h / 2 + barH / 2);
      if (isActive) {
        gradient.addColorStop(0, "#22d3ee");
        gradient.addColorStop(0.5, "#818cf8");
        gradient.addColorStop(1, "#34d399");
      } else {
        gradient.addColorStop(0, "rgba(255,255,255,0.08)");
        gradient.addColorStop(1, "rgba(255,255,255,0.03)");
      }

      ctx.fillStyle = gradient;
      const roundedH = Math.max(3, barH);
      ctx.beginPath();
      ctx.roundRect(x, h / 2 - roundedH / 2, barWidth, roundedH, 2);
      ctx.fill();
    }
  }, [isActive]);

  useEffect(() => {
    let animId: number;
    const loop = () => {
      draw();
      animId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(animId);
  }, [draw]);

  return <canvas ref={canvasRef} width={800} height={60} className="w-full h-[60px]" />;
}

export default function LiveStudioPage() {
  const [languages, setLanguages] = useState<LanguageOption[]>([
    { code: "hi", name: "Hindi", flag: "🇮🇳", bcp47: "hi-IN", script: "Devanagari" },
    { code: "en", name: "English", flag: "🇬🇧", bcp47: "en-US", script: "Latin" },
    { code: "ta", name: "Tamil", flag: "🇮🇳", bcp47: "ta-IN", script: "Tamil" },
    { code: "te", name: "Telugu", flag: "🇮🇳", bcp47: "te-IN", script: "Telugu" },
    { code: "mr", name: "Marathi", flag: "🇮🇳", bcp47: "mr-IN", script: "Devanagari" },
    { code: "kn", name: "Kannada", flag: "🇮🇳", bcp47: "kn-IN", script: "Kannada" },
  ]);

  const [sourceMode, setSourceMode] = useState<"auto" | "manual">("auto");
  const [sourceLang, setSourceLang] = useState("hi");
  const [targetLang, setTargetLang] = useState("en");
  const [detectedLang, setDetectedLang] = useState("hi");

  const [selectedTargets, setSelectedTargets] = useState<string[]>(["en", "ta"]);
  const [isMultiTarget, setIsMultiTarget] = useState(false);

  const [voiceProfile, setVoiceProfile] = useState("clone_speaker");
  const [sessionMode, setSessionMode] = useState("conversation");

  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentAgentState, setCurrentAgentState] = useState("listening");
  const [activePipelineStep, setActivePipelineStep] = useState(0);

  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [traceData, setTraceData] = useState<any>(null);

  const wsRef = useRef<WebSocket | null>(null);

  const [transcripts, setTranscripts] = useState<
    Array<{ id: number; speaker: string; text: string; time: string; type: "source" | "translated"; lang: string }>
  >([
    { id: 1, speaker: "Speaker", text: "नमस्ते, मैं लाइव डब प्लेटफॉर्म का परीक्षण कर रहा हूँ।", time: "19:26:01", type: "source", lang: "Hindi" },
    { id: 2, speaker: "LiveDub Agent", text: "Hello, I am testing the LiveDub platform.", time: "19:26:02", type: "translated", lang: "English" },
  ]);

  /* ─── Fetch Single Source of Truth Languages on Mount ─── */
  useEffect(() => {
    fetch("http://localhost:8000/languages")
      .then((res) => res.json())
      .then((data) => {
        if (data.languages && Array.isArray(data.languages)) {
          setLanguages(data.languages);
        }
      })
      .catch(() => {
        // Fallback to default list if backend offline
      });
  }, []);

  /* ─── Swap Source and Target Languages ─── */
  const handleSwapLanguages = () => {
    const oldSource = sourceMode === "auto" ? detectedLang : sourceLang;
    setSourceLang(targetLang);
    setTargetLang(oldSource);
    setSourceMode("manual");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "language_update",
          source: targetLang,
          targets: [oldSource],
          voice: voiceProfile,
          reason: "user_swap",
        })
      );
    }
  };

  /* ─── Start / Stop Live Session ─── */
  const toggleSession = () => {
    if (isSessionActive) {
      if (wsRef.current) wsRef.current.close();
      setIsSessionActive(false);
      setCurrentAgentState("listening");
    } else {
      setIsSessionActive(true);
      const wsUrl = `ws://localhost:8000/ws/live?src=${sourceLang}&tgt=${targetLang}&mode=${sessionMode}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setCurrentAgentState("listening");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.source_text) {
            setTranscripts((prev) => [
              ...prev,
              {
                id: Date.now(),
                speaker: "Speaker",
                text: data.source_text,
                time: new Date().toLocaleTimeString(),
                type: "source",
                lang: data.language_pair?.source_name || "Hindi",
              },
              {
                id: Date.now() + 1,
                speaker: "LiveDub Agent",
                text: data.translated_text,
                time: new Date().toLocaleTimeString(),
                type: "translated",
                lang: data.language_pair?.target_name || "English",
              },
            ]);
          }
        } catch {}
      };

      ws.onclose = () => {
        setIsSessionActive(false);
      };
    }
  };

  /* ─── Cycle Agent State and Pipeline Animation when Active ─── */
  useEffect(() => {
    if (!isSessionActive) return;
    const interval = setInterval(() => {
      setActivePipelineStep((prev) => (prev + 1) % pipelineSteps.length);
      const states = ["listening", "thinking", "translating", "speaking"];
      setCurrentAgentState(states[Math.floor(Math.random() * states.length)]);
    }, 2000);
    return () => clearInterval(interval);
  }, [isSessionActive]);

  /* ─── Export Handler ─── */
  const handleExport = (format: "json" | "md" | "metrics" | "trace") => {
    setShowExportMenu(false);
    window.open(`http://localhost:8000/session/default_session/export?format=${format}`, "_blank");
  };

  /* ─── Replay Trigger ─── */
  const handleOpenReplay = () => {
    fetch("http://localhost:8000/session/default_session/export?format=trace")
      .then((res) => res.json())
      .then((data) => {
        setTraceData(data);
        setShowReplayModal(true);
      })
      .catch(() => {
        alert("Session trace not ready yet. Run a session first!");
      });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-1/90 backdrop-blur-2xl border border-white/[0.06] rounded-3xl p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
            <Radio className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Live Studio
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                LiveKit Control Plane
              </span>
            </h1>
            <p className="text-xs text-white/40">
              Multilingual real-time speech translation & zero-shot voice cloning
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Replay Button */}
          <button
            type="button"
            onClick={handleOpenReplay}
            className="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-cyan-500/50 text-white text-xs font-semibold flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <Play className="w-3.5 h-3.5 text-cyan-400" /> Replay Session
          </button>

          {/* Export Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-white/20 text-white text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-white/60" /> Export Session ▾
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-2xl py-1 z-50">
                <button
                  type="button"
                  onClick={() => handleExport("json")}
                  className="w-full px-4 py-2 text-left text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white"
                >
                  📄 Session JSON
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("md")}
                  className="w-full px-4 py-2 text-left text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white"
                >
                  📝 Transcript (Markdown)
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("metrics")}
                  className="w-full px-4 py-2 text-left text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white"
                >
                  📊 Quality Metrics (JSON)
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("trace")}
                  className="w-full px-4 py-2 text-left text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white"
                >
                  🔍 Event Trace (Replay JSON)
                </button>
              </div>
            )}
          </div>

          {/* Start / Stop Session Button */}
          <button
            type="button"
            onClick={toggleSession}
            className={`px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2.5 transition-all shadow-lg hover:scale-105 active:scale-95 ${
              isSessionActive
                ? "bg-rose-500 text-white hover:bg-rose-600 shadow-rose-500/20"
                : "bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-cyan-500/20"
            }`}
          >
            {isSessionActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isSessionActive ? "End Session" : "Start Live Session"}</span>
          </button>
        </div>
      </div>

      {/* Session Mode Selector */}
      <SessionModeSelector selectedMode={sessionMode} onSelectMode={setSessionMode} />

      {/* Language Selector */}
      <LanguageSelector
        languages={languages}
        sourceMode={sourceMode}
        sourceLang={sourceLang}
        targetLang={targetLang}
        detectedLang={detectedLang}
        onSourceModeChange={setSourceMode}
        onSourceLangChange={setSourceLang}
        onTargetLangChange={setTargetLang}
        onSwapLanguages={handleSwapLanguages}
      />

      {/* Multi-Target Fan-out Panel */}
      <MultiTargetPanel
        languages={languages}
        selectedTargets={selectedTargets}
        onToggleTarget={(code) =>
          setSelectedTargets((prev) =>
            prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
          )
        }
        isEnabled={isMultiTarget}
        onToggleEnabled={setIsMultiTarget}
      />

      {/* Voice Profile Selector */}
      <VoiceProfileSelector
        selectedProfile={voiceProfile}
        onSelectProfile={setVoiceProfile}
      />

      {/* Studio Monitor Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Waveform + Agent State + Transcript */}
        <div className="lg:col-span-2 space-y-6">
          {/* Agent State Bar + Waveform */}
          <div className="bg-surface-1/80 backdrop-blur-xl border border-white/[0.06] rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/50 uppercase tracking-wider">
                Live Audio Energy & Agent State
              </span>
              <span className="text-xs font-mono text-cyan-400">16kHz Mono PCM</span>
            </div>

            <LiveWaveform isActive={isSessionActive} />

            {/* Agent State Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/[0.04]">
              {agentStates.map((state) => {
                const Icon = state.icon;
                const isActive = isSessionActive && currentAgentState === state.id;
                return (
                  <div
                    key={state.id}
                    className={`px-3 py-2 rounded-xl border flex items-center gap-2 transition-all ${
                      isActive
                        ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400 ring-1 ring-cyan-500/30"
                        : "bg-black/30 border-white/[0.04] text-white/30"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? "animate-pulse" : ""}`} />
                    <span className="text-xs font-bold">{state.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transcript Panel */}
          <div className="bg-surface-1/80 backdrop-blur-xl border border-white/[0.06] rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" /> Real-time Speech Transcript
              </span>
              <span className="text-xs font-mono text-white/30">Streaming UTF-8</span>
            </div>

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {transcripts.map((t) => (
                <div
                  key={t.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    t.type === "translated"
                      ? "bg-cyan-500/10 border-cyan-500/20 ml-6"
                      : "bg-white/[0.02] border-white/[0.04] mr-6"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-1">
                    <span className="font-bold text-white/70">{t.speaker}</span>
                    <span>
                      {t.lang} • {t.time}
                    </span>
                  </div>
                  <p
                    className={`text-sm ${
                      t.type === "translated" ? "text-cyan-300 font-semibold" : "text-white/90 font-medium"
                    }`}
                  >
                    {t.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Pipeline Stage + Metrics + Provider Score */}
        <div className="space-y-6">
          {/* Animated Pipeline Steps */}
          <div className="bg-surface-1/80 backdrop-blur-xl border border-white/[0.06] rounded-3xl p-5 space-y-4">
            <span className="text-xs font-bold text-white/50 uppercase tracking-wider block">
              Audio Pipeline Glow Traversal
            </span>

            <div className="space-y-2.5">
              {pipelineSteps.map((step, idx) => {
                const isActive = isSessionActive && activePipelineStep === idx;
                return (
                  <div
                    key={step.name}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                      isActive
                        ? "bg-cyan-500/20 border-cyan-500/40 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/30"
                        : "bg-black/30 border-white/[0.04] text-white/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: step.color }}
                      ></div>
                      <div>
                        <div className="text-xs font-bold">{step.name}</div>
                        <div className="text-[10px] text-white/30 font-mono">{step.detail}</div>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {step.latency}ms
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Provider Router Score Card */}
          <div className="bg-surface-1/80 backdrop-blur-xl border border-white/[0.06] rounded-3xl p-5 space-y-3">
            <span className="text-xs font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-400" /> Intelligent Provider Router
            </span>

            <div className="p-3 bg-black/40 border border-white/[0.06] rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">MockProvider (Fallback Route)</span>
                <span className="text-xs font-mono font-bold text-emerald-400">85 / 100</span>
              </div>
              <p className="text-[11px] text-white/40 leading-relaxed">
                Evaluated health (+20), streaming (+20), voice clone (+15). Active direction: {sourceLang.toUpperCase()} → {targetLang.toUpperCase()}.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Replay Modal */}
      {showReplayModal && traceData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <ReplayViewer traceData={traceData} onClose={() => setShowReplayModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
