import React from "react";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "LiveDub Enterprise",
  description: "Production-Oriented Multilingual Speech AI Platform — Real-Time Translation, Voice Cloning & Observability",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface-0 text-slate-100 antialiased">
        <Sidebar />
        <main className="ml-[240px] min-h-screen">
          <div className="max-w-[1400px] mx-auto px-6 py-6">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
