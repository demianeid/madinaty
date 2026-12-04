import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "تتبع حالة البلاغ والاستعلام العام",
  description:
    "استعلم عن حالة بلاغك البلدي وسجل المعالجة الميدانية بالرقم المرجعي العام دون الحاجة لتسجيل الدخول.",
  alternates: {
    canonical: "/track",
  },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
