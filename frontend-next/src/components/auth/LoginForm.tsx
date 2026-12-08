"use client";

import Link from "next/link";
import { GraduationCap, ArrowLeft } from "lucide-react";
import UltraAuthCard from "./UltraAuthCard";

export default function LoginForm() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#09090B] text-[#18181B] dark:text-white flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden">
      {/* Top Bar with Back to Landing Page */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between pt-2">
        <Link
          href="/"
          className="flex items-center gap-2 group text-sm text-zinc-600 dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Landing Page</span>
        </Link>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="text-base font-extrabold text-[#18181B] dark:text-white">LearnSphere</span>
        </Link>
      </header>

      {/* Centered Ultra Auth Card */}
      <main className="flex-1 flex items-center justify-center py-10">
        <UltraAuthCard embedded={false} />
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-zinc-500 pb-2">
        LearnSphere LMS Cloud • Secure Institutional Single Sign-On
      </footer>
    </div>
  );
}
