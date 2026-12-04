"use client";

import { useState } from "react";
import Link from "next/link";

export interface ReportContactCardProps {
  publicReference: string;
  createdBy?: {
    name?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
  } | null;
  authority?: {
    nameAr: string;
    contactEmail?: string | null;
  } | null;
  className?: string;
}

/**
 * Displays citizen contact channels (phone & email) and authority follow-up details
 * consistently in both the quick preview drawer and full report details page.
 */
export function ReportContactCard({
  publicReference,
  createdBy,
  authority,
  className = "",
}: ReportContactCardProps) {
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-3 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <h3 className="text-xs font-bold text-[#142D4E] flex items-center gap-1.5">
          <svg className="w-4 h-4 text-[#0891B2] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
            />
          </svg>
          <span>معلومات التواصل والمتابعة</span>
        </h3>

        <Link
          href={`/track?ref=${encodeURIComponent(publicReference)}`}
          className="text-[11px] font-bold text-[#0891B2] hover:text-[#0E7490] hover:underline shrink-0"
        >
          رابط التتبع العام ←
        </Link>
      </div>

      <div className="space-y-2.5 text-xs">
        {/* Reporter Name */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400 font-medium shrink-0">المواطن المُبلِّغ:</span>
          <span className="font-bold text-[#142D4E] truncate">
            {createdBy?.name || "مواطن مسجل"}
          </span>
        </div>

        {/* Reporter Phone */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400 font-medium shrink-0">رقم الهاتف:</span>
          {createdBy?.phoneNumber ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <a
                href={`tel:${createdBy.phoneNumber}`}
                dir="ltr"
                className="font-mono font-bold text-[#0891B2] hover:text-[#0E7490] hover:underline truncate"
              >
                {createdBy.phoneNumber}
              </a>
              <button
                type="button"
                onClick={() => handleCopyPhone(createdBy.phoneNumber!)}
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 hover:bg-cyan-50 text-slate-600 hover:text-[#0891B2] border border-slate-200/80 transition-colors cursor-pointer shrink-0"
                title="نسخ رقم الهاتف"
              >
                {copiedPhone ? "تم ✓" : "نسخ"}
              </button>
            </div>
          ) : (
            <span className="text-slate-400 text-[11px]">غير مسجل</span>
          )}
        </div>

        {/* Reporter Email */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400 font-medium shrink-0">البريد الإلكتروني:</span>
          {createdBy?.email ? (
            <a
              href={`mailto:${createdBy.email}`}
              dir="ltr"
              className="font-mono text-[11px] font-semibold text-slate-700 hover:text-[#0891B2] hover:underline truncate max-w-[210px]"
              title={createdBy.email}
            >
              {createdBy.email}
            </a>
          ) : (
            <span className="text-slate-400 text-[11px]">غير متوفر</span>
          )}
        </div>

        {/* Authority Follow-Up Channel */}
        <div className="pt-2 border-t border-slate-100 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 font-medium shrink-0">جهة المتابعة:</span>
            <span className="font-bold text-slate-800 truncate">
              {authority?.nameAr || "قيد التعيين الآلي"}
            </span>
          </div>
          {authority?.contactEmail && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400 font-medium shrink-0">بريد الجهة:</span>
              <a
                href={`mailto:${authority.contactEmail}`}
                dir="ltr"
                className="font-mono text-[11px] text-slate-600 hover:text-[#0891B2] hover:underline truncate max-w-[210px]"
              >
                {authority.contactEmail}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
