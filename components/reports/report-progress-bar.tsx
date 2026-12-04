"use client";

import { ReportStatus } from "@prisma/client";

export const REPORT_STATUS_BADGE_CLASSES: Record<ReportStatus, string> = {
  [ReportStatus.NEW]: "badge-status-new",
  [ReportStatus.UNDER_REVIEW]: "badge-status-under-review",
  [ReportStatus.ASSIGNED]: "badge-status-assigned",
  [ReportStatus.IN_PROGRESS]: "badge-status-in-progress",
  [ReportStatus.WAITING_FOR_RESIDENT]: "badge-workflow-condition",
  [ReportStatus.RESOLVED]: "badge-status-resolved",
  [ReportStatus.CLOSED]: "badge-status-closed",
  [ReportStatus.CLOSED_NO_RESPONSE]: "badge-status-closed-no-response",
  [ReportStatus.REJECTED]: "badge-status-rejected",
  [ReportStatus.REOPENED]: "badge-status-rejected",
};

/**
 * Renders the 3-step visual progress bar (تسجيل ← تنفيذ ← إصلاح) for active reports.
 */
export function ReportProgressBar({
  status,
  className = "max-w-[110px]",
}: {
  status: ReportStatus;
  className?: string;
}) {
  if (status === ReportStatus.REJECTED || status === ReportStatus.CLOSED_NO_RESPONSE) {
    return null;
  }
  const isAdvanced = status !== ReportStatus.NEW;
  const isDone = status === ReportStatus.RESOLVED || status === ReportStatus.CLOSED;

  return (
    <div
      className={`flex items-center gap-1 w-full ${className}`}
      title="مراحل التقدم: تسجيل ← تنفيذ ← إصلاح"
      aria-label="مراحل التقدم: تسجيل ← تنفيذ ← إصلاح"
    >
      <span className="h-1 flex-1 rounded-full bg-[#0891B2]" />
      <span className={`h-1 flex-1 rounded-full ${isAdvanced ? "bg-[#0891B2]" : "bg-slate-200"}`} />
      <span className={`h-1 flex-1 rounded-full ${isDone ? "bg-emerald-500" : "bg-slate-200"}`} />
    </div>
  );
}

/**
 * Compact camera counter pill indicating attached problem/resolution photos.
 */
export function ReportMediaBadge({
  media,
}: {
  media?: Array<{ id: string; isResolutionPhoto?: boolean }> | null;
}) {
  if (!media || media.length === 0) return null;
  const hasResolution = media.some((m) => m.isResolutionPhoto);
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${
        hasResolution
          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
          : "bg-slate-100 text-slate-600 border-slate-200/70"
      }`}
      title={
        hasResolution
          ? `${media.length} صور مرفقة (تتضمن توثيق الإصلاح)`
          : `${media.length} صور مرفقة`
      }
    >
      <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <span className="font-mono">{media.length}</span>
    </span>
  );
}
