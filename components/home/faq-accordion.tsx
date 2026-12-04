"use client";

import { useState } from "react";

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq((prev) => (prev === index ? null : index));
  };

  return (
    <div className="space-y-4">
      {items.map((faq, idx) => {
        const isOpen = activeFaq === idx;
        return (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-white transition-all overflow-hidden shadow-xs hover:border-slate-300"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleFaq(idx)}
              className="w-full flex items-center justify-between p-5 text-right font-bold text-sm sm:text-base text-[#142D4E] hover:text-[#0891B2] transition-colors cursor-pointer"
            >
              <span>{faq.q}</span>
              <span
                className={`w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-mono transition-transform shrink-0 ${
                  isOpen ? "rotate-180 bg-cyan-50 text-[#0891B2]" : "text-slate-500"
                }`}
              >
                ↓
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3 bg-slate-50/50">
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
