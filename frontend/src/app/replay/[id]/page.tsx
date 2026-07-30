"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReplayViewer from "@/components/ReplayViewer";
import { ArrowLeft } from "lucide-react";

export default function ReplayPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = (params?.id as string) || "default_session";
  const [traceData, setTraceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:8000/session/${sessionId}/export?format=trace`)
      .then((res) => res.json())
      .then((data) => {
        setTraceData(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [sessionId]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">
            Session Replay: <span className="font-mono text-cyan-400">{sessionId}</span>
          </h1>
          <p className="text-xs text-white/40">Synchronized 1:1 Event Timeline Reconstruction</p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-white/40 font-mono text-sm border border-white/10 rounded-3xl bg-black/40">
          Loading session event trace...
        </div>
      ) : traceData ? (
        <ReplayViewer traceData={traceData} onClose={() => router.push("/sessions")} />
      ) : (
        <div className="p-12 text-center text-white/40 text-sm border border-white/10 rounded-3xl bg-black/40">
          Could not load session trace. Please verify backend is running.
        </div>
      )}
    </div>
  );
}
