"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAsync } from "@/hooks/useAsync";
import { approveEnrollmentRequest, fetchEnrollmentRequests, rejectEnrollmentRequest } from "@/lib/admin/api";
import { apiFetch } from "@/lib/api";
import { confirmDialog, toast } from "@/lib/toast-store";
import { getActivePlanConfig } from "@/lib/plans";
import { Copy, Mail, Trash2, Clock, CheckCircle2, Share2 } from "lucide-react";

const none = null;

interface PendingInvitation {
  token: string;
  name: string;
  email: string;
  course_id?: number | null;
  course_name?: string;
  expires_at?: string | null;
  created_at?: string;
}

export default function EnrollmentRequestsView() {
  const { data, error, loading, reload } = useAsync(fetchEnrollmentRequests, none);
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [invitesLoading, setInvitesLoading] = useState(true);

  const loadInvitations = useCallback(async () => {
    setInvitesLoading(true);
    try {
      const { ok, body } = await apiFetch<{ success?: boolean; invitations?: PendingInvitation[] }>(
        "/api/admin/pending-invitations"
      );
      if (ok && body?.success) {
        setInvitations(body.invitations || []);
      }
    } catch {
      // ignore
    } finally {
      setInvitesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  const copyInviteLink = (token: string) => {
    const url = `${window.location.origin}/register?token=${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Registration invite link copied!");
  };

  const revokeInvite = async (token: string, name: string) => {
    const ok = await confirmDialog.confirm({
      title: "Revoke Invitation",
      message: `Revoke the pending registration link for ${name}?`,
      type: "warning",
    });
    if (!ok) return;
    try {
      const { ok: resOk, body } = await apiFetch<{ success?: boolean; error?: string }>(
        `/api/admin/pending-invitations/${encodeURIComponent(token)}`,
        { method: "DELETE" }
      );
      if (resOk && body?.success) {
        toast.info("Invitation revoked");
        loadInvitations();
      } else {
        toast.error(body?.error || "Failed to revoke invitation");
      }
    } catch {
      toast.error("Network error while revoking invitation");
    }
  };

  async function approve(requestId: number) {
    const ok = await confirmDialog.confirm({ title: "Approve Request", message: "Approve this enrollment request?", type: "info" });
    if (!ok) return;
    try {
      const res = await approveEnrollmentRequest(requestId);
      if (res.success) {
        toast.success(`Enrollment approved!\nStudent email: ${res.studentEmail}`);
        reload();
      } else {
        toast.error("Error: " + (res.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Error approving enrollment:", err);
      toast.error("Failed to approve enrollment");
    }
  }

  async function reject(requestId: number) {
    const ok = await confirmDialog.confirm({ title: "Reject Request", message: "Reject this enrollment request?", type: "warning" });
    if (!ok) return;
    try {
      const res = await rejectEnrollmentRequest(requestId);
      if (res.success) {
        toast.info("Enrollment request rejected");
        reload();
      } else {
        toast.error("Error: " + (res.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Error rejecting enrollment:", err);
      toast.error("Failed to reject enrollment");
    }
  }

  return (
    <div id="enrollmentRequests" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800" style={{ marginBottom: 0 }}>
            Pending Student Joins & Invitations
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track students who have been invited by email or have not yet joined via a class link.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/students?new=1"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Invite Student</span>
          </Link>
          <Link
            href="/admin/courses"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-bold transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Class Join Links</span>
          </Link>
        </div>
      </div>

      {/* Section 1: Pending Email Invitations (Not Yet Joined) */}
      <div className="bg-white rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Mail className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Pending Email Invitations ({invitations.length})</span>
          </h2>
          <span className="text-xs text-zinc-500">Students who have not completed `/register` yet</span>
        </div>

        {invitesLoading ? (
          <p className="text-sm text-zinc-500">Loading pending invitations...</p>
        ) : invitations.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#FAFAF9] dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
            All invited students have joined, or no email invitations are pending.
          </div>
        ) : (
          <div className="space-y-3">
            {invitations.map((inv) => {
              const isExpired = inv.expires_at ? Date.now() > new Date(inv.expires_at).getTime() : false;
              return (
                <div
                  key={inv.token}
                  className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 bg-[#FAFAF9] dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#18181B] dark:text-white text-sm">{inv.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          isExpired
                            ? "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {isExpired ? "Expired" : "Pending Join"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{inv.email}</p>
                    <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                      Target Class: {inv.course_name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyInviteLink(inv.token)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Invite Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => revokeInvite(inv.token, inv.name)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Manual Course Enrollment Requests */}
      <div className="bg-white rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Course Enrollment Requests ({data?.length || 0})</span>
          </h2>
          {!getActivePlanConfig().enrollmentRequestsEnabled && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
              Disabled in Plan / Workspace Settings
            </span>
          )}
        </div>
        {!getActivePlanConfig().enrollmentRequestsEnabled ? (
          <p className="text-sm text-zinc-500">
            Student self-enrollment requests are currently disabled. On Tuition Center or Academy Pro plans, you can enable or disable this from the Dashboard Workspace Modules card.
          </p>
        ) : (
          <div id="enrollmentRequestsList" className="space-y-4">
          {loading ? (
            <p className="text-gray-500 text-sm">Loading requests...</p>
          ) : error ? (
            <p className="text-red-600 text-sm">Failed to load requests</p>
          ) : !data || data.length === 0 ? (
            <p className="text-gray-500 text-sm">No pending manual enrollment requests.</p>
          ) : (
            data.map((req) => (
              <div key={req.request_id} className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Student Name</p>
                    <p className="font-semibold text-gray-900">{req.student_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Challan #</p>
                    <p className="font-mono text-sm font-semibold">{req.challan_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Course</p>
                    <p className="font-semibold text-gray-900">{req.course_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-semibold text-accent">PKR {req.fee_amount}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">{req.student_email}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => approve(req.request_id)} className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition cursor-pointer">
                    ✓ Approve
                  </button>
                  <button onClick={() => reject(req.request_id)} className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition cursor-pointer">
                    ✗ Reject
                  </button>
                </div>
              </div>
            ))
          )}
          </div>
        )}
      </div>
    </div>
  );
}
