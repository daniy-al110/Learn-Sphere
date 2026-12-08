"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminData } from "@/components/admin/AdminDataProvider";
import {
  fetchFeeChallans,
  fetchFeeChallanSettings,
  generateBulkFeeChallans,
  generateFeeChallan,
  saveFeeChallanSettings,
  updateFeeChallanStatus,
} from "@/lib/admin/api";
import { challanPrintHtml, formatPKR } from "@/lib/student/helpers";
import type { FeeChallan, WorkspaceChallanSettings } from "@/lib/student/types";

function defaultBillingPeriod() {
  const now = new Date();
  const label = now.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  return `Monthly Fee - ${label}`;
}

function defaultDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

const EMPTY_SETTINGS: WorkspaceChallanSettings = {
  organization_name: "",
  fee_mode: "per_course",
  default_fee_pkr: 5000,
  payment_method: "Bank Transfer",
  bank_name: "",
  account_title: "",
  account_number: "",
  payment_instructions: "",
};

export default function FeeChallansView() {
  const { students } = useAdminData();
  const [challans, setChallans] = useState<FeeChallan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [settings, setSettings] = useState<WorkspaceChallanSettings>(EMPTY_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [billingPeriod, setBillingPeriod] = useState(defaultBillingPeriod);
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [customAmount, setCustomAmount] = useState("");
  const [reissue, setReissue] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [bulkIssuing, setBulkIssuing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [rows, wsSettings] = await Promise.all([
        fetchFeeChallans(),
        fetchFeeChallanSettings().catch(() => EMPTY_SETTINGS),
      ]);
      setChallans(rows);
      if (wsSettings) setSettings(wsSettings);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load fee challans");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return challans.filter((c) => {
      if (statusFilter !== "All" && c.status.toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      const period = (c.billing_period || c.semester || "").toLowerCase();
      return (
        String(c.challan_number || "").toLowerCase().includes(q) ||
        String(c.student_name || "").toLowerCase().includes(q) ||
        String(c.student_email || "").toLowerCase().includes(q) ||
        period.includes(q)
      );
    });
  }, [challans, search, statusFilter]);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setError("");
    setNotice("");
    try {
      const saved = await saveFeeChallanSettings(settings);
      setSettings(saved);
      setNotice("Workspace fee & payment settings saved.");
      setShowSettings(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleGenerateSingle(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudentId) {
      setError("Please select a student from your workspace.");
      return;
    }
    setIssuing(true);
    setError("");
    setNotice("");
    try {
      const parsedCustom = customAmount.trim() ? Number(customAmount) : null;
      const created = await generateFeeChallan({
        student_id: Number(selectedStudentId),
        billing_period: billingPeriod.trim() || defaultBillingPeriod(),
        due_date: dueDate,
        reissue,
        custom_amount: parsedCustom && parsedCustom > 0 ? parsedCustom : null,
      });
      setNotice(`Challan ${created.challan_number} generated successfully.`);
      setCustomAmount("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate challan");
    } finally {
      setIssuing(false);
    }
  }

  async function handleGenerateBulk() {
    setBulkIssuing(true);
    setError("");
    setNotice("");
    try {
      const parsedCustom = customAmount.trim() ? Number(customAmount) : null;
      const res = await generateBulkFeeChallans({
        billing_period: billingPeriod.trim() || defaultBillingPeriod(),
        due_date: dueDate,
        reissue,
        custom_amount: parsedCustom && parsedCustom > 0 ? parsedCustom : null,
      });
      setNotice(
        `Generated ${res.issued.length} workspace challan(s). Skipped ${res.skipped.length}.`,
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk generation failed");
    } finally {
      setBulkIssuing(false);
    }
  }

  async function handleToggleStatus(c: FeeChallan) {
    if (!c.challan_id) return;
    const next = c.status === "Paid" ? "Pending" : "Paid";
    setError("");
    try {
      await updateFeeChallanStatus(c.challan_id, next);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update challan status");
    }
  }

  function handlePrint(c: FeeChallan) {
    const html = challanPrintHtml({
      ...c,
      organization_name: c.organization_name || settings.organization_name || "Academy",
      payment_details: c.payment_details || {
        payment_method: settings.payment_method,
        bank_name: settings.bank_name,
        account_title: settings.account_title,
        account_number: settings.account_number,
        payment_instructions: settings.payment_instructions,
      },
    });
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Fee Challan Management
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {settings.organization_name ? (
              <>
                <span className="font-semibold text-teal-600 dark:text-teal-400">
                  {settings.organization_name}
                </span>{" "}
                ·{" "}
              </>
            ) : null}
            {settings.fee_mode === "flat_monthly"
              ? `Flat Monthly (${formatPKR(settings.default_fee_pkr)})`
              : `Per Course (${formatPKR(settings.default_fee_pkr)} / course)`}
            {settings.payment_method ? ` · ${settings.payment_method}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {showSettings ? "Hide Fee Settings" : "Fee & Payment Settings"}
          </button>
          <button
            type="button"
            onClick={handleGenerateBulk}
            disabled={bulkIssuing}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {bulkIssuing ? "Generating..." : "Generate Workspace Challans"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 dark:border-teal-900/50 dark:bg-teal-950/30 dark:text-teal-300">
          {notice}
        </div>
      ) : null}

      {showSettings ? (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Workspace Fee & Payment Settings
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Shown on generated challans, printable PDFs, and student payment portals.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Organization / Academy Name
              </label>
              <input
                type="text"
                value={settings.organization_name}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, organization_name: e.target.value }))
                }
                placeholder="e.g. Apex Tuition Academy"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Fee Calculation Mode
              </label>
              <select
                value={settings.fee_mode}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    fee_mode: e.target.value === "flat_monthly" ? "flat_monthly" : "per_course",
                  }))
                }
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="per_course">Per Enrolled Course</option>
                <option value="flat_monthly">Flat Monthly Fee</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Default Fee (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={settings.default_fee_pkr}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, default_fee_pkr: Number(e.target.value) || 0 }))
                }
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Payment Method
              </label>
              <select
                value={settings.payment_method}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, payment_method: e.target.value }))
                }
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Raast">Raast</option>
                <option value="Easypaisa / JazzCash">Easypaisa / JazzCash</option>
                <option value="Cash at Office">Cash at Office</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Bank / Service Name
              </label>
              <input
                type="text"
                value={settings.bank_name}
                onChange={(e) => setSettings((s) => ({ ...s, bank_name: e.target.value }))}
                placeholder="e.g. Meezan Bank / Easypaisa"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Account Title
              </label>
              <input
                type="text"
                value={settings.account_title}
                onChange={(e) => setSettings((s) => ({ ...s, account_title: e.target.value }))}
                placeholder="e.g. Apex Academy"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Account / IBAN / Raast Number
              </label>
              <input
                type="text"
                value={settings.account_number}
                onChange={(e) => setSettings((s) => ({ ...s, account_number: e.target.value }))}
                placeholder="e.g. 0300-1234567 or PK..."
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Payment Instructions (Optional)
              </label>
              <input
                type="text"
                value={settings.payment_instructions}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, payment_instructions: e.target.value }))
                }
                placeholder="e.g. Share payment screenshot with the office or enter reference ID"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
            >
              {savingSettings ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGenerateSingle}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Issue Challan
          </h2>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Student *
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="">Select a student...</option>
              {students.data.map((st) => (
                <option key={String(st.student_id)} value={String(st.student_id)}>
                  {st.name} — {st.email} (#{st.student_id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Fee Period / Title *
            </label>
            <input
              type="text"
              value={billingPeriod}
              onChange={(e) => setBillingPeriod(e.target.value)}
              placeholder="e.g. Monthly Fee - Dec 2026"
              required
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Due Date *
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Custom Amount (PKR, optional)
            </label>
            <input
              type="number"
              min={0}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder={`Auto (${formatPKR(settings.default_fee_pkr)} ${settings.fee_mode === "flat_monthly" ? "flat" : "/ course"})`}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={reissue}
              onChange={(e) => setReissue(e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-teal-600 focus:ring-teal-500"
            />
            <span>Reissue even if this billing period already has a challan</span>
          </label>

          <button
            type="submit"
            disabled={issuing}
            className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {issuing ? "Generating..." : "Generate Challan"}
          </button>
        </form>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Search Challans
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, challan ID, or fee period..."
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div className="w-36">
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-teal-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                  <th className="px-3 py-2.5">Challan</th>
                  <th className="px-3 py-2.5">Student</th>
                  <th className="px-3 py-2.5">Fee Period</th>
                  <th className="px-3 py-2.5">Courses / Mode</th>
                  <th className="px-3 py-2.5">Amount</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-zinc-500">
                      Loading challans...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-zinc-500">
                      No fee challans found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => {
                    const period = c.billing_period || c.semester || "Monthly Fee";
                    const courseCount = (c.courses || []).length;
                    const modeLabel =
                      c.fee_mode === "flat_monthly"
                        ? "Flat Monthly"
                        : `${courseCount} course${courseCount === 1 ? "" : "s"}`;
                    return (
                      <tr key={String(c.challan_id ?? c.challan_number)}>
                        <td className="px-3 py-3 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {c.challan_number}
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-medium text-zinc-900 dark:text-zinc-100">
                            {c.student_name || `Student #${c.challan_id || ""}`}
                          </div>
                          {c.student_email ? (
                            <div className="text-xs text-zinc-500">{c.student_email}</div>
                          ) : null}
                        </td>
                        <td className="px-3 py-3 text-zinc-700 dark:text-zinc-300">{period}</td>
                        <td className="px-3 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                          {modeLabel}
                        </td>
                        <td className="px-3 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                          {formatPKR(c.total_amount ?? c.amount)}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              c.status === "Paid"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(c)}
                              className="rounded border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                              {c.status === "Paid" ? "Mark Pending" : "Mark Paid"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePrint(c)}
                              className="rounded bg-zinc-900 px-2 py-1 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600"
                            >
                              PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
