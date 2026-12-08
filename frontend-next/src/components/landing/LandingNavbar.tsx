"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { GraduationCap, ArrowRight, Menu, X, Sparkles, Shield, User } from "lucide-react";

interface LandingNavbarProps {
  onStartClass?: () => void;
}

export default function LandingNavbar({ onStartClass }: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold text-[#18181B] dark:text-[#FAFAF9] tracking-tight">LearnSphere</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-600/10 text-teal-700 dark:text-teal-400 border border-teal-600/20">
                  LMS
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 tracking-wider uppercase font-medium">
                Academic Cloud System
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("roles")}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white transition-colors cursor-pointer"
            >
              Role Portals
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("curriculum")}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white transition-colors cursor-pointer"
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("pricing")}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("metrics")}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white transition-colors cursor-pointer"
            >
              Performance
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("faq")}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white transition-colors cursor-pointer"
            >
              FAQ
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            {onStartClass && (
              <button
                type="button"
                onClick={onStartClass}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              >
                <span>Register Academy & Start Class</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToSection("auth-section")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>Log In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-4 duration-200">
          <button
            type="button"
            onClick={() => scrollToSection("features")}
            className="block w-full text-left py-2 text-base font-medium text-zinc-300 hover:text-white"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("roles")}
            className="block w-full text-left py-2 text-base font-medium text-zinc-300 hover:text-white"
          >
            Role Portals
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("curriculum")}
            className="block w-full text-left py-2 text-base font-medium text-zinc-300 hover:text-white"
          >
            Courses
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("pricing")}
            className="block w-full text-left py-2 text-base font-medium text-zinc-300 hover:text-white"
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("metrics")}
            className="block w-full text-left py-2 text-base font-medium text-zinc-300 hover:text-white"
          >
            Performance
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("faq")}
            className="block w-full text-left py-2 text-base font-medium text-zinc-300 hover:text-white"
          >
            FAQ
          </button>
          <div className="pt-2 space-y-2">
            {onStartClass && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartClass();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-teal-300 bg-teal-500/10 border border-teal-500/30 shadow-md"
              >
                <Sparkles className="w-4 h-4 text-teal-400" />
                <span>Create Class Free</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToSection("auth-section")}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r bg-teal-600 shadow-md"
            >
              <span>Log In to Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
