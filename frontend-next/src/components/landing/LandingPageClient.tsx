"use client";

import { useState } from "react";
import LandingNavbar from "./LandingNavbar";
import UltraAuthCard from "../auth/UltraAuthCard";
import RoleShowcase from "./RoleShowcase";
import FeatureGrid from "./FeatureGrid";
import CoursePreview from "./CoursePreview";
import PricingSection from "./PricingSection";
import StatsAndTestimonials from "./StatsAndTestimonials";
import FaqAccordion from "./FaqAccordion";
import LandingFooter from "./LandingFooter";
import QuickStartClassModal from "./QuickStartClassModal";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  GraduationCap,
  Users,
  Video,
  Database,
  CheckCircle2,
} from "lucide-react";

export default function LandingPageClient() {
  const [selectedDemoRole, setSelectedDemoRole] = useState<"student" | "teacher" | "admin">("admin");
  const [showQuickClassModal, setShowQuickClassModal] = useState(false);

  const handleRoleSelect = (role: "student" | "teacher" | "admin") => {
    setSelectedDemoRole(role);
  };

  const scrollToAuth = () => {
    const el = document.getElementById("auth-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToRoles = () => {
    const el = document.getElementById("roles");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#18181B] dark:bg-[#09090B] dark:text-[#FAFAF9] selection:bg-teal-600 selection:text-white relative overflow-x-hidden">
      {/* Sticky Navbar */}
      <LandingNavbar onStartClass={() => setShowQuickClassModal(true)} />

      <main>
        {/* HERO SECTION */}
        <section className="pt-32 pb-20 md:pt-40 md:pb-28 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Compelling Hook & Value Proposition */}
              <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
                {/* Status Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-teal-600" />
                  <span>Academic Cloud LMS</span>
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#18181B] dark:text-[#FAFAF9] tracking-tight leading-[1.1]">
                  Campus operations and{" "}
                  <span className="text-teal-600 dark:text-teal-400">
                    virtual classrooms
                  </span>
                  , unified.
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Connect students, instructors, and academic leadership in one workspace. Launch a class in under a minute with automated GPA ledgers, WebRTC lecture rooms, and token-verified enrollment.
                </p>

                {/* Feature Value Highlights */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1 max-w-xl mx-auto lg:mx-0 text-left">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                      <Zap className="w-4 h-4" />
                      <span>Automated Grading</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">Instant GPA Calculation</div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      <Video className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <span>WebRTC Jitsi</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">1-Click Lecture Rooms</div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 col-span-2 sm:col-span-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      <Database className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <span>Token Security</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">Rate-Limited Join Links</div>
                  </div>
                </div>

                {/* Call-to-action buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickClassModal(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-teal-600 hover:bg-teal-700 transition-colors cursor-pointer"
                  >
                    <span>Register Academy & Start Class</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={scrollToAuth}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
                  >
                    <span>Log In to Workspace</span>
                  </button>
                </div>

                {/* Social Proof Metric Line */}
                <div className="pt-3 flex items-center justify-center lg:justify-start gap-4 text-xs text-zinc-400">
                  <div className="flex -space-x-2">
                    <div className="w-7 h-7 rounded-full bg-teal-500 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-white">
                      DK
                    </div>
                    <div className="w-7 h-7 rounded-full bg-indigo-500 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-white">
                      AS
                    </div>
                    <div className="w-7 h-7 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-white">
                      KS
                    </div>
                  </div>
                  <span className="text-zinc-600 dark:text-zinc-400">
                    Trusted by <strong className="text-[#18181B] dark:text-white">25,000+ scholars</strong> & faculty across 24 departments.
                  </span>
                </div>
              </div>

              {/* Right Column: The Integrated Hero Auth Card */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <UltraAuthCard
                  embedded={true}
                  initialRole={selectedDemoRole}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: Role Ecosystem (Student, Teacher, Admin) */}
        <RoleShowcase onSelectRoleDemo={handleRoleSelect} />

        {/* SECTION: Architectural Capabilities Grid */}
        <FeatureGrid />

        {/* SECTION: Active Academic Curriculum */}
        <CoursePreview onPromptLogin={scrollToAuth} />

        {/* SECTION: Transparent Academy Pricing */}
        <PricingSection onSelectFreePlan={() => setShowQuickClassModal(true)} />

        {/* SECTION: Metrics & Testimonials */}
        <StatsAndTestimonials />

        {/* SECTION: FAQ Accordion */}
        <FaqAccordion />

        {/* CALL TO ACTION BANNER */}
        <section className="py-20 relative overflow-hidden">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-2xl bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-8 sm:p-14 text-center shadow-sm overflow-hidden">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#18181B] dark:text-white tracking-tight">
                Step into the Next Generation of Campus Learning
              </h2>
              <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
                Join thousands of students and faculty members who have upgraded their academic workflow with LearnSphere.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowQuickClassModal(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-sm text-white bg-teal-600 hover:bg-teal-700 transition-colors cursor-pointer"
                >
                  <span>Start Free • Create Your Class</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 flex items-center justify-center gap-6 text-xs text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Instant Automatic Role Detection
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Self-Service Password Reset
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quick Start Class Modal */}
      {showQuickClassModal && (
        <QuickStartClassModal onClose={() => setShowQuickClassModal(false)} />
      )}

      {/* Modern Footer */}
      <LandingFooter />
    </div>
  );
}
