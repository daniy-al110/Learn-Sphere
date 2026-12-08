"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, type IconName } from "./icons";
import { useSidebar } from "./SidebarProvider";
import { initialsOf } from "@/lib/student/helpers";
import { useSession } from "@/hooks/useSession";
import { getActivePlanConfig } from "@/lib/plans";
import { useLogout } from "./LogoutButton";
import { GraduationCap, LogOut, Sparkles } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  permission?: string;
}

interface SidebarProps {
  items: NavItem[];
  fallbackName: string;
  tagline?: string;
  logoutMode?: "navigate" | "signout";
  logoutHref?: string;
  fallbackInitial?: string;
  fixedName?: string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export default function Sidebar({
  items,
  fallbackName,
  tagline = "Ready to learn?",
  logoutMode = "navigate",
  logoutHref = "/login",
  fallbackInitial = "S",
  fixedName,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { open, closeSidebar } = useSidebar();
  const { session } = useSession();
  const signOut = useLogout();
  const asideRef = useRef<HTMLElement>(null);

  const name = session.userName || fallbackName;
  const initial = fixedName
    ? fallbackInitial
    : session.userName
      ? initialsOf(session.userName)[0]
      : fallbackInitial;

  const isPlatformSuperAdmin =
    session.role === "admin" &&
    (session.userEmail?.toLowerCase() === "kradtech4@gmail.com" ||
     session.userEmail?.toLowerCase() === "admin@kradtech.com" ||
     session.userEmail?.toLowerCase() === "admin@learnsphere.com" ||
     (Array.isArray(session.permissions) && session.permissions.includes("PLATFORM_SUPER_ADMIN")));

  const [sectionsEnabled, setSectionsEnabled] = useState(true);
  const [degreesEnabled, setDegreesEnabled] = useState(true);
  useEffect(() => {
    const sync = () => {
      const cfg = getActivePlanConfig();
      setSectionsEnabled(cfg.sectionsEnabled);
      setDegreesEnabled(cfg.degreesEnabled);
    };
    sync();
    window.addEventListener("academy-plan-changed", sync);
    return () => window.removeEventListener("academy-plan-changed", sync);
  }, []);

  const filteredItems = items.filter((item) => {
    if (item.href === "/admin/sections" && !sectionsEnabled && !isPlatformSuperAdmin) {
      return false;
    }
    if (item.href === "/admin/registration-windows" && !degreesEnabled && !isPlatformSuperAdmin) {
      return false;
    }
    if (!item.permission) return true;
    if (session.role !== "admin") return true;
    if (isPlatformSuperAdmin) return true;
    return Array.isArray(session.permissions) && session.permissions.includes(item.permission);
  });

  useEffect(() => {
    if (open && window.innerWidth < 1024)
      asideRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key !== "Tab" || !open) return;
    const focusable = asideRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  const roleLabel =
    session.role === "admin"
      ? (isPlatformSuperAdmin ? "PLATFORM SUPER ADMIN" : "WORKSPACE ADMIN")
      : session.role === "teacher"
        ? "TEACHER"
        : "STUDENT";

  return (
    <>
      <aside
        ref={asideRef}
        id="sidebar"
        onKeyDown={onKeyDown}
        className={`fixed left-0 top-0 h-screen w-64 bg-white dark:bg-[#111313] border-r border-zinc-200 dark:border-zinc-800 text-[#18181B] dark:text-white flex flex-col transition-all duration-300 ease-in-out z-50 transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-teal-600/10 border border-teal-600/20 dark:border-teal-500/25 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold text-[#18181B] dark:text-white tracking-tight">
                  LearnSphere
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-600/10 text-teal-700 dark:text-teal-400 border border-teal-600/20 dark:border-teal-500/30">
                  LMS
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 tracking-wider uppercase font-mono font-medium">
                Academy Portal
              </p>
            </div>
          </Link>
        </div>

        {/* User Card */}
        <div className="p-3.5 mx-3 my-3 rounded-xl bg-[#FAFAF9] dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-sm">
              <span>{initial}</span>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#111313]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold text-[#18181B] dark:text-white truncate">
                {fixedName ? fixedName : name}
              </p>
            </div>
            <span className="text-[9px] font-bold text-teal-700 dark:text-teal-400 tracking-wider uppercase block truncate">
              {roleLabel}
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-2 flex flex-col gap-1 overflow-y-auto scrollbar-thin">
          {filteredItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                aria-current={active ? "page" : undefined}
                className={`nav-item group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${active
                    ? "bg-teal-600/10 dark:bg-teal-500/10 text-teal-800 dark:text-white border border-teal-600/25 dark:border-teal-500/30 font-bold"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900/80 border border-transparent"
                  }`}
              >
                <div
                  className={`p-1 rounded-lg transition-colors ${active
                      ? "text-teal-600 dark:text-teal-400"
                      : "text-zinc-500 dark:text-zinc-400 group-hover:text-teal-600 dark:group-hover:text-teal-300"
                    }`}
                >
                  <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                </div>
                <span className="truncate">{item.label}</span>
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout Footer */}
        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 shrink-0">
          <button
            type="button"
            className="logout-btn w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-semibold text-xs text-zinc-700 dark:text-zinc-200 bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 transition-colors cursor-pointer"
            onClick={() => {
              closeSidebar();
              if (logoutMode === "signout") void signOut();
              else router.push(logoutHref);
            }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop Overlay */}
      <div
        id="sidebarOverlay"
        aria-hidden="true"
        onClick={closeSidebar}
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ease-in-out ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
      />
    </>
  );
}
