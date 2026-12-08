"use client";

import { GraduationCap } from "lucide-react";

interface UltraLoadingScreenProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
}

export default function UltraLoadingScreen({
  label = "Accessing Academic Workspace...",
  sublabel = "Syncing PostgreSQL cloud ledger • 256-bit TLS Encrypted",
  fullScreen = true,
}: UltraLoadingScreenProps) {
  return (
    <div
      className={`${
        fullScreen
          ? "fixed inset-0 z-50 bg-[#FAFAF9] dark:bg-[#09090B] flex items-center justify-center p-6"
          : "w-full min-h-[360px] flex items-center justify-center p-6"
      } text-[#18181B] dark:text-white overflow-hidden`}
    >
      <div className="relative z-10 flex flex-col items-center text-center max-w-sm space-y-5">
        {/* Central Logo Box */}
        <div className="w-14 h-14 rounded-2xl bg-teal-600/10 border border-teal-600/25 flex items-center justify-center">
          <GraduationCap className="w-7 h-7 text-teal-600 dark:text-teal-400" />
        </div>

        {/* Loading Text */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-600/10 border border-teal-600/20 text-teal-700 dark:text-teal-400 text-[11px] font-bold tracking-wider uppercase mb-1">
            <span>LearnSphere LMS</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-white tracking-tight">
            {label}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
            {sublabel}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-48 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden relative">
          <div className="absolute top-0 bottom-0 left-0 right-0 bg-teal-600 animate-[progress_1.4s_ease-in-out_infinite] rounded-full" />
        </div>
      </div>
    </div>
  );
}
