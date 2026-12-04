import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "بوابة الدخول والتسجيل",
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
