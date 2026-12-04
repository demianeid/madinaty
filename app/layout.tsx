import type { Metadata } from "next";
import { Suspense } from "react";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { WebsiteBackground } from "@/components/ui/website-background";
import { clientEnv } from "@/lib/env";

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_APP_URL),
  applicationName: "مدينتي",
  title: {
    default: "مدينتي | المنصة الموحدة للبلاغات والخدمات البلدية",
    template: "%s | مدينتي",
  },
  description:
    "المنصة الرقمية الموحدة للإبلاغ عن مشاكل البنية التحتية والبيئة والمرافق العامة ومتابعتها مع الجهات المختصة في الإسكندرية بكل شفافية وسرعة.",
  keywords: [
    "مدينتي",
    "بلاغات بلدية",
    "الإسكندرية",
    "صيانة الطرق",
    "إنارة الشوارع",
    "الصرف الصحي",
    "النظافة والبيئة",
    "الخدمات البلدية الذكية",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "مدينتي",
    title: "مدينتي | المنصة الموحدة للبلاغات والخدمات البلدية",
    description:
      "بلّغ عن أعطال الطرق والإنارة والصرف والنظافة في الإسكندرية وتابع مراحل الإصلاح الميداني خطوة بخطوة.",
    images: [
      {
        url: "/images/hero-alexandria-v2.jpg",
        width: 1200,
        height: 630,
        alt: "منصة مدينتي — مدينة أذكى لحياة أفضل",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "مدينتي | المنصة الموحدة للبلاغات والخدمات البلدية",
    description:
      "المنصة الرقمية الموحدة للإبلاغ عن أعطال المرافق والبنية التحتية ومتابعة المعالجة الميدانية.",
    images: ["/images/hero-alexandria-v2.jpg"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/images/logo/madinaty-app-icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${ibmPlexSansArabic.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-[#0B1E38] text-slate-100 selection:bg-[#0891B2] selection:text-white relative">
        <Suspense fallback={null}>
          <WebsiteBackground />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
