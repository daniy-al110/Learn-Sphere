"use client";

import { useState, type FormEvent } from "react";
import { useAdminData } from "./AdminDataProvider";
import { AddButton, BackButton, EmptyRow, HEAD_BG, NO_MARGIN, PILL, PLUS_ICON, TH, errText, pillStyle, rowClass } from "./ui";
import { updateCourseSchedule } from "@/lib/admin/api";
import { toast } from "@/lib/toast-store";

const INPUT = "w-full max-w-md p-2 border rounded-lg";

export default function SchedulingView() {
  const { courses } = useAdminData();

  const [showForm, setShowForm] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [schedule, setSchedule] = useState("");
  const [duration, setDuration] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [result, setResult] = useState<{ text: string; color: string } | null>(null);

  function pickCourse(id: string) {
    setCourseId(id);
    const c = courses.data.find((x) => String(x.course_id) === String(id));
    setSchedule(c?.schedule || "");
    setDuration(c?.duration || "");
  }

  function openForCourse(id?: string) {
    if (id) {
      pickCourse(id);
    } else {
      setCourseId("");
      setSchedule("");
      setDuration("");
    }
    setResult(null);
    setShowForm(true);
  }

  async function saveSchedule(e: FormEvent) {
    e.preventDefault();
    if (!courseId || !schedule.trim() || !duration.trim()) return toast.warning("Please fill in all fields");
    setSavingSchedule(true);
    setResult(null);
    try {
      await updateCourseSchedule(courseId, schedule.trim(), duration.trim());
      toast.success("Schedule saved successfully!");
      courses.reload();
      setCourseId("");
      setSchedule("");
      setDuration("");
      setShowForm(false);
    } catch (err) {
      console.error("Schedule save failed", err);
      setResult({ text: "✗ Error saving schedule: " + errText(err), color: "red" });
    } finally {
      setSavingSchedule(false);
    }
  }

  if (showForm) {
    return (
      <div id="scheduling" className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800" style={NO_MARGIN}>Course Scheduling & Duration</h1>
          <BackButton onClick={() => setShowForm(false)} />
        </div>
        <div className="max-w-3xl bg-white rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
          <h2 className="text-lg font-semibold mb-4">Add or Update Course Schedule</h2>
          <div className="bg-teal-50 dark:bg-teal-950/30 border-l-4 border-teal-600 p-4 mb-5 rounded-r-lg">
            <p className="text-sm text-teal-800 dark:text-teal-300">
              <strong>Instructions:</strong> Select a course, enter its schedule and duration, then click &quot;Save Schedule&quot;. The schedule will be visible to students and teachers in their portals.
            </p>
          </div>
          <form onSubmit={saveSchedule} style={{ boxShadow: "none", padding: 0, marginBottom: 0 }}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Select Course</label>
                <select required value={courseId} onChange={(e) => pickCourse(e.target.value)} className={INPUT}>
                  <option value="">{courses.error ? "Error loading courses" : "Choose a course..."}</option>
                  {courses.data.map((c) => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Schedule (e.g., Mon-Wed 10:00-11:30)</label>
                <input type="text" required placeholder="e.g., Mon-Wed 10:00-11:30" value={schedule} onChange={(e) => setSchedule(e.target.value)} className={INPUT} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Duration (e.g., 1.5 hours)</label>
                <input type="text" required placeholder="e.g., 1.5 hours" value={duration} onChange={(e) => setDuration(e.target.value)} className={INPUT} />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingSchedule}
                  className="bg-accent text-white px-6 py-2 rounded-lg hover:bg-accent-hover cursor-pointer disabled:opacity-70 font-semibold"
                  style={{ backgroundColor: "#0d9488", width: "auto", marginBottom: 0 }}
                >
                  {savingSchedule ? "Saving..." : "Save Schedule"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600 font-semibold hover:bg-gray-50 cursor-pointer"
                  style={{ background: "none", width: "auto", marginBottom: 0 }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
          {result && <div className="mt-4 text-sm" style={{ color: result.color }}>{result.text}</div>}
        </div>
      </div>
    );
  }

  return (
    <div id="scheduling" className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800" style={NO_MARGIN}>Course Scheduling & Duration</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            View and update weekly class schedules and session durations.
          </p>
        </div>
        <AddButton onClick={() => openForCourse()}>{PLUS_ICON}Add / Update Schedule</AddButton>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr style={HEAD_BG}>
              {["Course", "Schedule", "Duration", "Actions"].map((h) => (
                <th key={h} className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {courses.loading ? (
              <EmptyRow colSpan={4} text="Loading course schedules..." />
            ) : courses.error ? (
              <tr><td colSpan={4} className="px-6 py-4 text-center text-red-500">Error loading courses</td></tr>
            ) : courses.data.length === 0 ? (
              <EmptyRow colSpan={4} text="No courses found." icon />
            ) : (
              courses.data.map((c, idx) => (
                <tr key={String(c.course_id)} className={rowClass(idx)}>
                  <td className="px-6 py-3 text-sm font-bold text-gray-800">{c.course_name || "-"}</td>
                  <td className="px-6 py-3 text-sm text-gray-600">{c.schedule || <span className="text-zinc-400 italic">Not scheduled</span>}</td>
                  <td className="px-6 py-3 text-sm text-gray-600">{c.duration || <span className="text-zinc-400 italic">—</span>}</td>
                  <td className="px-6 py-3 text-sm">
                    <button
                      type="button"
                      onClick={() => openForCourse(String(c.course_id))}
                      className={PILL}
                      style={pillStyle("#e0f2fe", "#0369a1")}
                    >
                      ✏️ Edit Schedule
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
