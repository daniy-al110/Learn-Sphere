"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/layout/icons";
import { useSession } from "@/hooks/useSession";
import { apiFetch, postJson } from "@/lib/api";
import { toast } from "@/lib/toast-store";
import { Send, Plus, Inbox, Mail, User, X, CheckCircle2, Reply } from "lucide-react";

interface Message {
  message_id: number;
  sender_key: string;
  receiver_key: string;
  sender_name: string;
  receiver_name: string;
  subject: string;
  content: string;
  is_read: number;
  created_at: string;
}

interface UserOpt {
  user_key: string;
  name: string;
  email: string;
  role: string;
}

export default function MessagesView() {
  const { session, ready } = useSession();
  const [activeTab, setActiveTab] = useState<"inbox" | "sent">("inbox");
  const [messages, setMessages] = useState<{ inbox: Message[]; sent: Message[] }>({
    inbox: [],
    sent: [],
  });
  const [loading, setLoading] = useState(true);

  // Compose modal state
  const [composeOpen, setComposeOpen] = useState(false);
  const [users, setUsers] = useState<UserOpt[]>([]);
  const [recipientRole, setRecipientRole] = useState<"All" | "Admin" | "Teacher" | "Student">("All");
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  // View modal state
  const [viewMessage, setViewMessage] = useState<Message | null>(null);

  const userKey = session.role + "_" + session.userId;

  useEffect(() => {
    if (ready && session.userId) {
      fetchMessages();
      fetchUsers();
    }
  }, [ready, session]);

  async function fetchMessages() {
    try {
      setLoading(true);
      const { body: data } = await apiFetch<any>(`/api/messages?user_key=${userKey}`);
      if (data?.success) {
        setMessages({ inbox: data.received, sent: data.sent });
      }
    } catch {
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  }

  async function fetchUsers() {
    try {
      const { body: data } = await apiFetch<any>("/api/users");
      if (data?.success) {
        setUsers(data.users.filter((u: UserOpt) => u.user_key !== userKey));
      }
    } catch {}
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!recipient || !content) return toast.warning("Recipient and content are required.");
    setSending(true);
    try {
      const recUser = users.find((u) => u.user_key === recipient);
      const { body: data } = await postJson<any>("/api/messages", {
        sender_key: userKey,
        sender_name: session.userName || session.role,
        receiver_key: recipient,
        receiver_name: recUser?.name || recipient,
        subject,
        content,
      });
      if (data.success) {
        toast.success("Message dispatched securely!");
        setComposeOpen(false);
        setRecipient("");
        setSubject("");
        setContent("");
        fetchMessages();
      } else {
        toast.error(data.error || "Failed to send message");
      }
    } catch {
      toast.error("Network error delivering message");
    } finally {
      setSending(false);
    }
  }

  async function openMessage(m: Message) {
    setViewMessage(m);
    if (activeTab === "inbox" && m.is_read === 0) {
      try {
        await apiFetch(`/api/messages/${m.message_id}/read`, { method: "PATCH" });
        setMessages((prev) => ({
          ...prev,
          inbox: prev.inbox.map((msg) =>
            msg.message_id === m.message_id ? { ...msg, is_read: 1 } : msg
          ),
        }));
      } catch {}
    }
  }

  const displayList = activeTab === "inbox" ? messages.inbox : messages.sent;
  const unreadCount = messages.inbox.filter((m) => !m.is_read).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#18181B] dark:text-white tracking-tight">
            Messages
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-0.5">
            Direct communication across teachers, administration, and students.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposeOpen(true)}
          className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r bg-teal-600 hover:from-teal-600 hover:to-teal-700 shadow-md shadow-teal-500/25 flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Dispatch</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-white dark:bg-[#18181B]/80 rounded-2xl shadow-sm dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] border border-gray-200 dark:border-white/10 overflow-hidden">
        {/* Tab switchers */}
        <div className="flex border-b border-gray-100 dark:border-white/10 bg-[#FAFAF9]/50 dark:bg-zinc-800/40">
          <button
            type="button"
            onClick={() => setActiveTab("inbox")}
            className={`flex-1 py-3.5 px-4 font-bold text-xs sm:text-sm text-center transition cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "inbox"
                ? "bg-white dark:bg-[#18181B] text-teal-500 border-b-2 border-teal-500"
                : "text-zinc-500 dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white"
            }`}
          >
            <span>Inbox</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-teal-500 text-white text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sent")}
            className={`flex-1 py-3.5 px-4 font-bold text-xs sm:text-sm text-center transition cursor-pointer ${
              activeTab === "sent"
                ? "bg-white dark:bg-[#18181B] text-teal-500 border-b-2 border-teal-500"
                : "text-zinc-500 dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white"
            }`}
          >
            Dispatched Outbox
          </button>
        </div>

        {/* Message List */}
        {loading ? (
          <div className="p-12 text-center text-zinc-400 animate-pulse text-sm">
            Accessing communication ledger...
          </div>
        ) : displayList.length === 0 ? (
          <div className="p-16 text-center text-zinc-400 flex flex-col items-center">
            <Inbox className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mb-3" />
            <p className="font-semibold text-sm">No messages in this folder.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {displayList.map((m) => {
              const isUnread = activeTab === "inbox" && !m.is_read;
              return (
                <div
                  key={m.message_id}
                  onClick={() => openMessage(m)}
                  className={`p-4 sm:p-5 hover:bg-[#FAFAF9] dark:hover:bg-white/[0.03] cursor-pointer transition flex items-center gap-4 ${
                    isUnread
                      ? "bg-teal-50/30 dark:bg-teal-500/5 font-semibold"
                      : ""
                  }`}
                >
                  <div
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      isUnread ? "bg-teal-500 shadow-[0_0_8px_rgba(13, 148, 136, 0.8)]" : "bg-transparent"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <p
                        className={`text-xs sm:text-sm truncate ${
                          isUnread
                            ? "font-extrabold text-[#18181B] dark:text-white"
                            : "font-semibold text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {activeTab === "inbox" ? m.sender_name : `Recipient: ${m.receiver_name}`}
                      </p>
                      <span className="text-[11px] text-zinc-400 whitespace-nowrap ml-3 font-mono">
                        {new Date(m.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p
                      className={`text-xs sm:text-sm truncate ${
                        isUnread
                          ? "text-[#18181B] dark:text-slate-200"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {m.subject || "(No Subject)"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compose Modal */}
      {composeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#18181B] rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-[#FAFAF9] dark:bg-zinc-800/50">
              <h2 className="text-sm font-bold text-[#18181B] dark:text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-teal-500" />
                <span>Compose New Dispatch</span>
              </h2>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSend} className="p-6 flex-1 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Role
                  </label>
                  <select
                    value={recipientRole}
                    onChange={(e) => {
                      const next = e.target.value as "All" | "Admin" | "Teacher" | "Student";
                      setRecipientRole(next);
                      setRecipient("");
                    }}
                    className="w-full px-3 py-2.5 bg-[#FAFAF9] dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 rounded-xl text-xs sm:text-sm text-[#18181B] dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="All">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Student">Student</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Recipient
                  </label>
                  <select
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF9] dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 rounded-xl text-xs sm:text-sm text-[#18181B] dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                    required
                  >
                    <option value="">Select Recipient Identity...</option>
                    {users
                      .filter((u) => recipientRole === "All" || u.role === recipientRole)
                      .map((u) => (
                        <option key={u.user_key} value={u.user_key}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF9] dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 rounded-xl text-xs sm:text-sm text-[#18181B] dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="Subject of discussion"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Message Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full min-h-[140px] px-3.5 py-2.5 bg-[#FAFAF9] dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 rounded-xl text-xs sm:text-sm text-[#18181B] dark:text-white focus:ring-2 focus:ring-teal-500 outline-none resize-y"
                  placeholder="Type your message here..."
                  required
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-xs cursor-pointer hover:bg-zinc-200 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r bg-teal-600 hover:from-teal-600 hover:to-teal-700 shadow-md shadow-teal-500/25 cursor-pointer disabled:opacity-70 transition flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? "Dispatching..." : "Send Dispatch"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Message Modal */}
      {viewMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#18181B] rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-[#FAFAF9] dark:bg-zinc-800/50">
              <h2 className="text-sm font-bold text-[#18181B] dark:text-white truncate">
                {viewMessage.subject || "(No Subject)"}
              </h2>
              <button
                type="button"
                onClick={() => setViewMessage(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white cursor-pointer ml-3 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="flex justify-between items-center text-xs pb-3 border-b border-gray-100 dark:border-white/5">
                <div>
                  <span className="text-zinc-400">Sender: </span>
                  <span className="font-bold text-[#18181B] dark:text-white">
                    {viewMessage.sender_name}
                  </span>
                </div>
                <span className="text-zinc-400 font-mono">
                  {new Date(viewMessage.created_at).toLocaleString()}
                </span>
              </div>
              <div className="text-zinc-700 dark:text-zinc-300 text-sm whitespace-pre-wrap leading-relaxed py-2">
                {viewMessage.content}
              </div>
            </div>
            <div className="px-6 py-3 border-t border-gray-100 dark:border-white/10 bg-[#FAFAF9] dark:bg-zinc-800/50 flex justify-end gap-2">
              {viewMessage.sender_key && viewMessage.sender_key !== userKey && (
                <button
                  type="button"
                  onClick={() => {
                    const key = viewMessage.sender_key;
                    const roleGuess: "All" | "Admin" | "Teacher" | "Student" = key.startsWith("admin_")
                      ? "Admin"
                      : key.startsWith("teacher_")
                        ? "Teacher"
                        : key.startsWith("student_")
                          ? "Student"
                          : "All";
                    setRecipientRole(roleGuess);
                    setRecipient(key);
                    const sub = viewMessage.subject || "";
                    setSubject(sub.startsWith("Re:") ? sub : `Re: ${sub || "(No Subject)"}`);
                    setContent("");
                    setViewMessage(null);
                    setComposeOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Reply className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMessage(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
