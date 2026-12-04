"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function HeroTrackForm() {
  const router = useRouter();
  const [heroTrackRef, setHeroTrackRef] = useState("");

  return (
    <div className="mt-7 pt-5 border-t border-white/15 max-w-md">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
        </span>
        <span className="text-xs font-bold text-cyan-200">
          هل لديك بلاغ سابق؟ تتبع حالته الآن
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const sanitized = heroTrackRef.trim().replace(/^#+/, "");
          if (sanitized) {
            router.push(`/track?ref=${encodeURIComponent(sanitized)}`);
          }
        }}
        className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.3)] focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/25 transition-all"
      >
        <div className="relative flex-1 flex items-center px-2" dir="ltr">
          <span className="text-cyan-400 font-mono text-sm font-bold select-none mr-1">#</span>
          <input
            type="text"
            value={heroTrackRef}
            onChange={(e) => setHeroTrackRef(e.target.value)}
            placeholder="MD-2026-X891"
            aria-label="الرقم المرجعي للبلاغ"
            className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none font-mono py-1 tracking-wider"
          />
        </div>
        <button
          type="submit"
          disabled={!heroTrackRef.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0891B2] hover:bg-[#0E7490] active:bg-[#155E75] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm px-4 py-2.5 shadow-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          <span>استعلام</span>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
      </form>
    </div>
  );
}
