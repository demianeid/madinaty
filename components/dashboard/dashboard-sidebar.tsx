"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { MadinatyLogo } from "@/components/ui/madinaty-logo";
import { UserRole } from "@prisma/client";
import { signOut } from "@/lib/auth/auth-client";

const SIDEBAR_STORAGE_KEY = "madinaty_sidebar_collapsed";
const SIDEBAR_EVENT = "madinaty-sidebar-collapse-change";

function subscribeSidebarCollapse(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarCollapseSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useSidebarCollapsed(): [boolean, () => void] {
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapse,
    getSidebarCollapseSnapshot,
    () => false
  );

  const toggle = useCallback(() => {
    try {
      const next = !getSidebarCollapseSnapshot();
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // ignore storage errors
    }
  }, []);

  return [collapsed, toggle];
}

interface DashboardSidebarProps {
  role: UserRole;
  roleLabelOverride?: string;
  scopeTitle?: string;
  scopeSubtitle?: string;
  userName: string;
  userEmail: string;
  activeFilter?: string;
  onFilterChange?: (status: string) => void;
  canManageStaff?: boolean;
  activeView?: "REPORTS" | "STAFF";
  onSelectView?: (view: "REPORTS" | "STAFF") => void;
  counts?: {
    total: number;
    inProgress: number;
    waiting: number;
    resolved: number;
  };
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2]/50 focus-visible:ring-offset-1";

function CollapsedTooltip({ label, badge }: { label: string; badge?: number }) {
  return (
    <span
      role="tooltip"
      className="hidden md:inline-flex items-center gap-2 absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-[#142D4E] text-white text-[11px] font-semibold whitespace-nowrap shadow-lg opacity-0 translate-x-1 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 z-50"
    >
      <span>{label}</span>
      {typeof badge === "number" && (
        <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[10px] font-mono tabular-nums">
          {badge}
        </span>
      )}
    </span>
  );
}

export function DashboardSidebar({
  role,
  roleLabelOverride,
  scopeTitle,
  scopeSubtitle,
  userName,
  userEmail,
  activeFilter = "",
  onFilterChange,
  canManageStaff = false,
  activeView = "REPORTS",
  onSelectView,
  counts,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = role === UserRole.ADMIN;
  const isStaff = role === UserRole.STAFF;
  const isDashboardRoute = pathname === "/dashboard";
  const isAdminAuditRoute = pathname === "/admin";

  const roleLabel =
    roleLabelOverride ||
    (isAdmin ? "مدير المنظومة العام" : isStaff ? "طاقم العمليات" : "مواطن");

  // Handle ESC key and scroll lock on mobile drawer
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && mobileOpen) {
        onCloseMobile();
      }
    }
    if (mobileOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen, onCloseMobile]);

  const reportNavItems = [
    {
      id: "",
      label: isAdmin
        ? "كافة بلاغات المحافظة"
        : isStaff
        ? "طابور مهام الجهة"
        : "كافة البلاغات",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      count: counts?.total,
      dotColor: "",
      badgeClass: "bg-slate-100 text-slate-700",
    },
    {
      id: "IN_PROGRESS",
      label: "قيد المعالجة الميدانية",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
        </svg>
      ),
      count: counts?.inProgress,
      dotColor: "bg-indigo-500",
      badgeClass: "bg-indigo-50 text-indigo-700 border border-indigo-200/70",
    },
    {
      id: "WAITING_FOR_RESIDENT",
      label: "بانتظار رد المواطن",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      count: counts?.waiting,
      dotColor: "bg-amber-500",
      badgeClass: "bg-amber-50 text-amber-800 border border-amber-200/70",
    },
    {
      id: "RESOLVED",
      label: "تمت المعالجة والإصلاح",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      count: counts?.resolved,
      dotColor: "bg-emerald-500",
      badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    },
  ];

  const activeAccentSurface = isAdmin
    ? "bg-[#142D4E]/[0.07] text-[#142D4E] font-bold"
    : "bg-cyan-50/90 text-[#0E7490] font-bold";

  const activeAccentBar = isAdmin ? "bg-[#142D4E]" : "bg-[#0891B2]";

  const activeIconColor = isAdmin ? "text-[#142D4E]" : "text-[#0891B2]";

  /* ─────────────────────────── Sidebar Content ─────────────────────────── */
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-800 select-none">
      {/* ── Brand Header ── */}
      <div className="h-16 border-b border-slate-200/80 flex items-center relative shrink-0">
        {isCollapsed ? (
          <div className="flex items-center justify-center w-full">
            <Link
              href="/"
              aria-label="الصفحة الرئيسية - مدينتي"
              className={`group relative h-10 w-10 rounded-xl bg-slate-50 hover:bg-cyan-50/70 border border-slate-200/80 hover:border-cyan-200 flex items-center justify-center transition-colors ${FOCUS_RING}`}
            >
              <Image
                src="/images/logo/madinaty-app-icon.svg"
                alt="مدينتي"
                width={26}
                height={26}
                className="h-6 w-6 object-contain"
              />
              <CollapsedTooltip label="مدينتي — الرئيسية" />
            </Link>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="توسيع القائمة الجانبية"
              className={`hidden md:flex absolute -left-3 top-5 h-6 w-6 rounded-full bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-[#0891B2] hover:border-[#0891B2]/50 items-center justify-center transition-all cursor-pointer z-20 ${FOCUS_RING}`}
            >
              <svg className="w-3 h-3 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full px-4 gap-2">
            <Link
              href="/"
              className={`flex items-center gap-2.5 overflow-hidden group rounded-lg py-1 ${FOCUS_RING}`}
            >
              <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center shrink-0 group-hover:border-cyan-200 transition-colors">
                <Image
                  src="/images/logo/madinaty-app-icon.svg"
                  alt="مدينتي"
                  width={26}
                  height={26}
                  className="h-6 w-6 object-contain transition-transform group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <MadinatyLogo variant="dark" className="h-5 w-auto object-contain block" priority />
                <span
                  className={`text-[10px] font-bold block truncate mt-0.5 ${
                    isAdmin ? "text-[#142D4E]/80" : "text-[#0891B2]"
                  }`}
                >
                  {isAdmin ? "الرقابة المركزية" : isStaff ? "لوحة العمليات" : "بوابة المواطن"}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="طي القائمة الجانبية"
              title="طي القائمة"
              className={`hidden md:flex h-8 w-8 rounded-lg border border-slate-200/80 bg-slate-50/70 text-slate-500 hover:text-[#0891B2] hover:bg-cyan-50/60 hover:border-cyan-200 items-center justify-center transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="إغلاق القائمة"
              className={`md:hidden h-9 w-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer ${FOCUS_RING}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* ── Operational Scope Card (Expanded Only) ── */}
      {!isCollapsed && scopeTitle && (
        <div className="px-3 pt-3 shrink-0">
          <div
            className={`rounded-xl px-3 py-2.5 border ${
              isAdmin
                ? "bg-[#142D4E]/[0.04] border-[#142D4E]/10"
                : "bg-cyan-50/60 border-cyan-200/60"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  isAdmin ? "bg-[#142D4E]" : "bg-[#0891B2]"
                }`}
              />
              <p className="text-[11px] font-bold text-[#142D4E] truncate">{scopeTitle}</p>
            </div>
            {scopeSubtitle && (
              <p className="text-[10px] font-medium text-slate-500 truncate mt-0.5 pr-4">
                {scopeSubtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Navigation Body ── */}
      <div
        className={`flex-1 px-3 py-4 space-y-5 ${
          isCollapsed ? "overflow-y-auto md:overflow-visible" : "overflow-y-auto"
        }`}
      >
        {/* ════════════════════════════════════════════════
            ADMIN: Section 1 — الحوكمة والرقابة
            ════════════════════════════════════════════════ */}
        {isAdmin && (
          <div>
            {!isCollapsed && (
              <p className="px-3 text-[11px] font-bold text-slate-400 mb-1.5">
                الحوكمة والرقابة
              </p>
            )}
            <nav className="space-y-1" aria-label="الحوكمة والرقابة">
              {/* إدارة الموظفين والهيئات */}
              <button
                type="button"
                onClick={() => {
                  onSelectView?.("STAFF");
                  onCloseMobile();
                }}
                aria-pressed={activeView === "STAFF"}
                aria-label="إدارة الموظفين والهيئات"
                className={`group relative flex items-center text-xs transition-colors cursor-pointer ${FOCUS_RING} ${
                  isCollapsed
                    ? "justify-center w-11 h-11 mx-auto rounded-xl"
                    : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
                } ${
                  activeView === "STAFF"
                    ? activeAccentSurface
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#142D4E]"
                }`}
              >
                {activeView === "STAFF" && !isCollapsed && (
                  <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
                )}
                <svg
                  className={`w-[18px] h-[18px] shrink-0 ${
                    activeView === "STAFF" ? activeIconColor : "text-slate-400 group-hover:text-[#142D4E]"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {!isCollapsed && (
                  <span className="flex-1 text-right truncate">إدارة الموظفين والهيئات</span>
                )}
                {isCollapsed && <CollapsedTooltip label="إدارة الموظفين والهيئات" />}
              </button>

              {/* سجل التدقيق والبيانات */}
              <Link
                href="/admin"
                onClick={onCloseMobile}
                aria-current={isAdminAuditRoute && activeView !== "STAFF" ? "page" : undefined}
                aria-label="سجل التدقيق والبيانات"
                className={`group relative flex items-center text-xs transition-colors ${FOCUS_RING} ${
                  isCollapsed
                    ? "justify-center w-11 h-11 mx-auto rounded-xl"
                    : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
                } ${
                  isAdminAuditRoute && activeView !== "STAFF"
                    ? activeAccentSurface
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#142D4E]"
                }`}
              >
                {isAdminAuditRoute && activeView !== "STAFF" && !isCollapsed && (
                  <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
                )}
                <svg
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isAdminAuditRoute && activeView !== "STAFF"
                      ? activeIconColor
                      : "text-slate-400 group-hover:text-[#142D4E]"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {!isCollapsed && (
                  <span className="flex-1 text-right truncate">سجل التدقيق والبيانات</span>
                )}
                {isCollapsed && <CollapsedTooltip label="سجل التدقيق والبيانات" />}
              </Link>
            </nav>
          </div>
        )}

        {/* ════════════════════════════════════════════════
            STAFF (Sector Admin): إدارة القطاع
            ════════════════════════════════════════════════ */}
        {canManageStaff && isStaff && (
          <div>
            {!isCollapsed && (
              <p className="px-3 text-[11px] font-bold text-slate-400 mb-1.5">
                إدارة القطاع
              </p>
            )}
            <nav className="space-y-1" aria-label="إدارة القطاع">
              <button
                type="button"
                onClick={() => {
                  onSelectView?.("STAFF");
                  onCloseMobile();
                }}
                aria-pressed={activeView === "STAFF"}
                aria-label="إدارة فريق القطاع"
                className={`group relative flex items-center text-xs transition-colors cursor-pointer ${FOCUS_RING} ${
                  isCollapsed
                    ? "justify-center w-11 h-11 mx-auto rounded-xl"
                    : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
                } ${
                  activeView === "STAFF"
                    ? activeAccentSurface
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0E7490]"
                }`}
              >
                {activeView === "STAFF" && !isCollapsed && (
                  <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
                )}
                <svg
                  className={`w-[18px] h-[18px] shrink-0 ${
                    activeView === "STAFF" ? activeIconColor : "text-slate-400 group-hover:text-[#0891B2]"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {!isCollapsed && (
                  <span className="flex-1 text-right truncate">إدارة فريق القطاع</span>
                )}
                {isCollapsed && <CollapsedTooltip label="إدارة فريق القطاع" />}
              </button>
            </nav>
          </div>
        )}

        {/* ════════════════════════════════════════════════
            Section: طابور البلاغات / مراقبة البلاغات
            ════════════════════════════════════════════════ */}
        <div className={isCollapsed && (isAdmin || (canManageStaff && isStaff)) ? "border-t border-slate-100 pt-3" : ""}>
          {!isCollapsed && (
            <p className="px-3 text-[11px] font-bold text-slate-400 mb-1.5">
              {isAdmin ? "مراقبة البلاغات" : "طابور البلاغات"}
            </p>
          )}
          <nav className="space-y-1" aria-label="تصفية البلاغات">
            {reportNavItems.map((item) => {
              const active =
                isDashboardRoute && activeFilter === item.id && activeView === "REPORTS";
              const showUrgentDot =
                isCollapsed && item.dotColor && typeof item.count === "number" && item.count > 0 && item.id !== "";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onFilterChange?.(item.id);
                    onSelectView?.("REPORTS");
                    onCloseMobile();
                  }}
                  aria-pressed={active}
                  aria-label={item.label}
                  className={`group relative flex items-center text-xs transition-colors cursor-pointer ${FOCUS_RING} ${
                    isCollapsed
                      ? "justify-center w-11 h-11 mx-auto rounded-xl"
                      : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
                  } ${
                    active
                      ? activeAccentSurface
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-[#142D4E]"
                  }`}
                >
                  {active && !isCollapsed && (
                    <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
                  )}

                  <span
                    className={
                      active
                        ? activeIconColor
                        : "text-slate-400 group-hover:text-slate-700 transition-colors"
                    }
                  >
                    {item.icon}
                  </span>

                  {showUrgentDot && (
                    <span
                      className={`absolute top-2 left-2 h-2 w-2 rounded-full ring-2 ring-white ${item.dotColor}`}
                    />
                  )}

                  {!isCollapsed && (
                    <span className="flex-1 text-right truncate">{item.label}</span>
                  )}

                  {!isCollapsed && typeof item.count === "number" && (
                    <span
                      className={`text-[11px] font-mono tabular-nums font-bold px-2 py-0.5 rounded-full transition-colors ${
                        active
                          ? isAdmin
                            ? "bg-[#142D4E] text-white"
                            : "bg-[#0891B2] text-white"
                          : item.badgeClass
                      }`}
                    >
                      {item.count}
                    </span>
                  )}

                  {isCollapsed && <CollapsedTooltip label={item.label} badge={item.count} />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ════════════════════════════════════════════════
            Section: أدوات سريعة
            ════════════════════════════════════════════════ */}
        <div className={isCollapsed ? "border-t border-slate-100 pt-3" : ""}>
          {!isCollapsed && (
            <p className="px-3 text-[11px] font-bold text-slate-400 mb-1.5">
              أدوات سريعة
            </p>
          )}
          <nav className="space-y-1" aria-label="أدوات سريعة">
            {/* تقديم بلاغ جديد — للموظف والمواطن */}
            {!isAdmin && (
              <Link
                href="/reports/new"
                onClick={onCloseMobile}
                aria-current={pathname === "/reports/new" ? "page" : undefined}
                aria-label="تقديم بلاغ جديد"
                className={`group relative flex items-center text-xs font-bold transition-colors ${FOCUS_RING} ${
                  isCollapsed
                    ? "justify-center w-11 h-11 mx-auto rounded-xl"
                    : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl"
                } bg-cyan-50/90 text-[#0E7490] border border-cyan-200/80 hover:bg-[#0891B2] hover:text-white hover:border-[#0891B2]`}
              >
                <svg className="w-[18px] h-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4v16m8-8H4" />
                </svg>
                {!isCollapsed && <span className="flex-1 text-right truncate">تقديم بلاغ جديد</span>}
                {isCollapsed && <CollapsedTooltip label="تقديم بلاغ جديد" />}
              </Link>
            )}

            <Link
              href="/notifications"
              onClick={onCloseMobile}
              aria-current={pathname === "/notifications" ? "page" : undefined}
              aria-label="مركز التنبيهات"
              className={`group relative flex items-center text-xs transition-colors ${FOCUS_RING} ${
                isCollapsed
                  ? "justify-center w-11 h-11 mx-auto rounded-xl"
                  : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
              } ${
                pathname === "/notifications"
                  ? activeAccentSurface
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-[#142D4E]"
              }`}
            >
              {pathname === "/notifications" && !isCollapsed && (
                <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
              )}
              <svg
                className={`w-[18px] h-[18px] shrink-0 ${
                  pathname === "/notifications" ? activeIconColor : "text-slate-400 group-hover:text-slate-700"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {!isCollapsed && <span className="flex-1 text-right truncate">مركز التنبيهات</span>}
              {isCollapsed && <CollapsedTooltip label="مركز التنبيهات" />}
            </Link>

            <Link
              href="/track"
              onClick={onCloseMobile}
              aria-current={pathname === "/track" ? "page" : undefined}
              aria-label="تتبع برقم مرجعي"
              className={`group relative flex items-center text-xs transition-colors ${FOCUS_RING} ${
                isCollapsed
                  ? "justify-center w-11 h-11 mx-auto rounded-xl"
                  : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
              } ${
                pathname === "/track"
                  ? activeAccentSurface
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-[#142D4E]"
              }`}
            >
              {pathname === "/track" && !isCollapsed && (
                <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
              )}
              <svg
                className={`w-[18px] h-[18px] shrink-0 ${
                  pathname === "/track" ? activeIconColor : "text-slate-400 group-hover:text-slate-700"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {!isCollapsed && <span className="flex-1 text-right truncate">تتبع برقم مرجعي</span>}
              {isCollapsed && <CollapsedTooltip label="تتبع برقم مرجعي" />}
            </Link>

            <Link
              href="/settings"
              onClick={onCloseMobile}
              aria-current={pathname === "/settings" ? "page" : undefined}
              aria-label="الإعدادات والملف الشخصي"
              className={`group relative flex items-center text-xs transition-colors ${FOCUS_RING} ${
                isCollapsed
                  ? "justify-center w-11 h-11 mx-auto rounded-xl"
                  : "w-full gap-2.5 px-3 min-h-[40px] rounded-xl font-semibold"
              } ${
                pathname === "/settings"
                  ? activeAccentSurface
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-[#142D4E]"
              }`}
            >
              {pathname === "/settings" && !isCollapsed && (
                <span className={`absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full ${activeAccentBar}`} />
              )}
              <svg
                className={`w-[18px] h-[18px] shrink-0 ${
                  pathname === "/settings" ? activeIconColor : "text-slate-400 group-hover:text-slate-700"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {!isCollapsed && <span className="flex-1 text-right truncate">الإعدادات والملف الشخصي</span>}
              {isCollapsed && <CollapsedTooltip label="الإعدادات والملف الشخصي" />}
            </Link>
          </nav>
        </div>
      </div>

      {/* ── User Profile & Sign Out Footer ── */}
      <div className="p-3 border-t border-slate-200/80 bg-slate-50/70 shrink-0 space-y-2">
        <Link
          href="/settings"
          onClick={onCloseMobile}
          aria-label="الملف الشخصي والإعدادات"
          className={`group relative flex items-center rounded-xl transition-all ${FOCUS_RING} ${
            isCollapsed
              ? "justify-center w-11 h-11 mx-auto hover:bg-white"
              : "gap-2.5 p-2 hover:bg-white border border-transparent hover:border-slate-200/80 hover:shadow-xs"
          }`}
        >
          <div className="relative shrink-0">
            <div
              className={`h-9 w-9 rounded-xl text-white flex items-center justify-center font-bold text-xs shadow-xs ${
                isAdmin ? "bg-[#142D4E]" : "bg-[#0891B2]"
              }`}
            >
              {userName?.[0]?.toUpperCase() || "م"}
            </div>
            <span className="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>

          {!isCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#142D4E] truncate leading-snug">{userName}</p>
                <p className="text-[10px] text-slate-500 font-semibold truncate" title={userEmail}>
                  {roleLabel}
                </p>
              </div>
              <svg
                className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0891B2] transition-colors shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </>
          )}

          {isCollapsed && <CollapsedTooltip label={`${userName} • ${roleLabel}`} />}
        </Link>

        <button
          type="button"
          onClick={async () => {
            await signOut();
            router.push("/login");
          }}
          aria-label="تسجيل الخروج"
          className={`group relative flex items-center justify-center rounded-xl border border-slate-200/90 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-semibold text-slate-600 transition-colors cursor-pointer shadow-xs ${FOCUS_RING} ${
            isCollapsed ? "w-11 h-10 mx-auto" : "w-full gap-2 min-h-[38px] px-3"
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {!isCollapsed && <span>تسجيل الخروج</span>}
          {isCollapsed && <CollapsedTooltip label="تسجيل الخروج" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent / Collapsible Sidebar */}
      <aside
        className={`hidden md:block fixed inset-y-0 right-0 h-screen border-l border-slate-200/90 bg-white shadow-[-2px_0_16px_rgba(20,45,78,0.04)] transition-[width] duration-300 ease-out z-30 shrink-0 overflow-visible ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Slide Over) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" dir="rtl">
          <div
            className="fixed inset-0 bg-[#0B1E38]/45 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl z-10 animate-in slide-in-from-right duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
