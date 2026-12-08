"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/config";
import { saveSession } from "@/lib/auth";
import { toast } from "@/lib/toast-store";
import {
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  User,
  Lock,
  Mail,
  Loader2
} from "lucide-react";

interface InvitationInfo {
  name: string;
  email: string;
  course_id?: number | null;
  course_name?: string | null;
  degree_program?: string;
  department?: string;
}

function RegisterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invite, setInvite] = useState<InvitationInfo | null>(null);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setVerifying(false);
      setError("No invitation token provided. Please use the link from your invitation email.");
      return;
    }

    async function verifyInvite() {
      try {
        setVerifying(true);
        setError(null);
        const res = await fetch(`${API_BASE_URL}/api/student/verify-invite?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setInvite(data.invitation);
          setName(data.invitation.name || "");
        } else {
          setError(data.error || "Invalid or expired invitation link.");
        }
      } catch {
        setError("Network error while verifying invitation link.");
      } finally {
        setVerifying(false);
      }
    }

    verifyInvite();
  }, [token]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.warning("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      toast.warning("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/student/complete-registration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          name: name.trim(),
          password
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.student) {
          saveSession("student", data.student, data.student.student_id);
        }
        toast.success(data.message || "Welcome to LearnSphere!");
        router.push("/student/landing");
      } else {
        toast.error(data.error || "Could not complete registration.");
      }
    } catch {
      toast.error("Network error while completing registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#18181B] dark:bg-[#09090B] dark:text-[#FAFAF9] flex flex-col justify-center items-center p-4">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-extrabold text-[#18181B] dark:text-[#FAFAF9] tracking-tight">LearnSphere</span>
        </Link>
      </div>

      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-7 sm:p-8 shadow-sm">
        {verifying ? (
          <div className="py-16 text-center space-y-4">
            <Loader2 className="w-8 h-8 text-teal-500 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-zinc-300">Verifying your invitation...</p>
          </div>
        ) : error ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-black text-white">Invitation Unavailable</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">{error}</p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors"
              >
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        ) : invite ? (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Student Invitation</span>
              </div>
              <h1 className="text-2xl font-black text-white">Complete Your Profile</h1>
              <p className="text-xs text-zinc-400">
                Set your password to activate your single LearnSphere student account.
              </p>
            </div>

            {invite.course_name && (
              <div className="p-3.5 rounded-2xl bg-zinc-950/80 border border-white/10 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center text-teal-400 shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Enrolling In</p>
                  <p className="text-sm font-bold text-white truncate">{invite.course_name}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleComplete} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={invite.email}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950/60 border border-white/10 text-sm text-zinc-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-white/15 text-sm text-white focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Create Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-white/15 text-sm text-white focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-white/15 text-sm text-white focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r bg-teal-600 hover:from-teal-600 hover:to-teal-700 shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Activating Account...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete Registration & Log In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111313]" />}>
      <RegisterContent />
    </Suspense>
  );
}

