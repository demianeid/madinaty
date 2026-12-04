import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "سياسة الخصوصية وحماية البيانات",
  description:
    "تعرّف على ضوابط حماية البيانات الشخصية وإزالة بيانات الكاميرا (EXIF) وتقريب الإحداثيات في منصة مدينتي.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900" dir="rtl">
      <Header />

      <main className="flex-1 container mx-auto max-w-4xl px-4 py-10 sm:py-14">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link href="/" className="hover:text-[#0891B2] transition-colors">
            الرئيسية
          </Link>
          <span>/</span>
          <span className="text-[#142D4E] font-bold">سياسة الخصوصية</span>
        </div>

        <article className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm space-y-8">
          <header className="border-b border-slate-100 pb-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 px-3 py-1 text-xs font-bold text-[#0891B2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2]" />
              حماية الخصوصية والبيانات
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#142D4E]">
              سياسة الخصوصية لمنصة مدينتي
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              آخر تحديث: ديسمبر 2026 — تنطبق على جميع خدمات تقديم البلاغات البلدية ومتابعتها.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">1. البيانات التي نجمعها</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              تجمع المنصة الحد الأدنى من البيانات اللازمة للتحقق من هوية المُبلِّغ وتوجيه الفرق الميدانية، وتشمل الاسم، والبريد الإلكتروني، ورقم الهاتف الاختياري، وتفاصيل البلاغ، والإحداثيات الجغرافية للمشكلة، والصور المرفقة.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">2. تنقية الصور وبيانات الموقع (EXIF/GPS)</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              تقوم المنصة تلقائياً بإعادة ترميز جميع الصور المرفوعة ومسح كافة البيانات الوصفية المخفية (EXIF وبيانات الجهاز وإحداثيات التصوير الدقيقة) قبل حفظها في التخزين السحابي الآمن، ولا تُعرض صور البلاغ إلا لصاحب البلاغ وطاقم الجهة المختصة المخوّل.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">3. الشفافية العامة وحماية الهوية</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              عند استخدام بوابة الاستعلام العام بالرمز المرجعي (مثل MD-XXXX-XXXX)، يتم إخفاء اسم المواطن ورقم هاتفه وبريده الإلكتروني والملاحظات الداخلية للفرق بالكامل، كما يتم تقريب الإحداثيات الجغرافية لحماية خصوصية المواقع السكنية القريبة.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">4. الاحتفاظ بالسجلات وسجل التدقيق</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              تخضع جميع عمليات الانتقال بين حالات البلاغ والتعديلات الإدارية لسجل تدقيق غير قابل للتعديل لضمان المساءلة والرقابة الإدارية على جودة معالجة الأعطال البلدية.
            </p>
          </section>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/terms"
              className="text-xs font-bold text-[#0891B2] hover:text-[#0E7490] underline"
            >
              الاطلاع على شروط الاستخدام
            </Link>
            <Link
              href="/reports/new"
              className="rounded-xl bg-[#0891B2] hover:bg-[#0E7490] px-5 py-2.5 text-xs font-bold text-white transition-colors"
            >
              تقديم بلاغ جديد
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
