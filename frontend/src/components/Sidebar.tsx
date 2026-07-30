"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Radio,
  LayoutDashboard,
  BarChart3,
  Activity,
  Cpu,
  GitBranch,
  Shield,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Live Studio", icon: Radio, accent: true },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/benchmarks", label: "Benchmarks", icon: BarChart3 },
  { href: "/evaluation", label: "Evaluation", icon: Activity },
  { href: "/providers", label: "Providers", icon: Cpu },
  { href: "/observability", label: "Observability", icon: GitBranch },
  { href: "/sessions", label: "Sessions", icon: Shield },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 z-50 w-[220px] h-screen bg-surface-1/90 backdrop-blur-2xl border-r border-white/[0.04] flex flex-col">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 opacity-80" />
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 blur-lg opacity-30" />
            <div className="relative w-full h-full rounded-lg flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2L14 6V10L8 14L2 10V6L8 2Z" fill="white" fillOpacity="0.9"/>
                <path d="M8 6L11 8V10L8 12L5 10V8L8 6Z" fill="rgba(8,9,12,0.5)"/>
              </svg>
            </div>
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-white tracking-tight leading-none">
              LiveDub
            </h1>
            <span className="text-[10px] font-semibold text-white/25 tracking-[0.15em] uppercase leading-none">
              Enterprise
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={isActive ? "nav-item-active" : "nav-item"}>
              <Icon className={`w-[15px] h-[15px] ${isActive ? (item.accent ? "text-cyan-400" : "text-white") : ""}`} />
              <span>{item.label}</span>
              {item.accent && isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Status */}
      <div className="px-4 py-4 border-t border-white/[0.04]">
        <div className="flex items-center gap-2">
          <div className="relative">
            <span className="w-2 h-2 rounded-full bg-emerald-400 block" />
            <span className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-30" />
          </div>
          <span className="text-[11px] font-medium text-emerald-400/80">All Systems Online</span>
        </div>
        <p className="text-[10px] text-white/15 mt-1 font-mono">v1.0.0 • LiveKit Agent Server</p>
      </div>
    </aside>
  );
}
