import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "شروط الاستخدام وضوابط البلاغات",
  description:
    "الشروط والأحكام المنظمة لاستخدام منصة مدينتي وتقديم البلاغات البلدية وآلية الاعتراضات في الإسكندرية.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900" dir="rtl">
      <Header />

      <main className="flex-1 container mx-auto max-w-4xl px-4 py-10 sm:py-14">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link href="/" className="hover:text-[#0891B2] transition-colors">
            الرئيسية
          </Link>
          <span>/</span>
          <span className="text-[#142D4E] font-bold">شروط الاستخدام</span>
        </div>

        <article className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm space-y-8">
          <header className="border-b border-slate-100 pb-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 px-3 py-1 text-xs font-bold text-[#0891B2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2]" />
              الحوكمة والضوابط التشغيلية
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#142D4E]">
              شروط الاستخدام لمنصة مدينتي
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              تنظم هذه الشروط تقديم البلاغات البلدية والتعامل مع الجهات المختصة عبر المنصة.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">1. نطاق الخدمة والطوارئ</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              منصة «مدينتي» مخصصة للبلاغات البلدية غير الطارئة داخل النطاق الجغرافي المعتمد لمحافظة الإسكندرية. في حالات الخطر الداهم أو الحرائق أو انهيار المباني أو تسربات الغاز أو الصعق الكهربائي، يجب الاتصال الفوري بخدمات الطوارئ (الدفاع المدني 180، الإسعاف 123، النجدة 122).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">2. دقة البلاغات والاستخدام المسؤول</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              يلتزم المستخدم بإرفاق صور حقيقية وواضحة للمشكلة البلدية في موقعها الفعلي، وعدم إرسال بلاغات كيدية أو متكررة أو صور غير ذات صلة. تخضع المرفقات لفحص آلي وبشري قبل الإسناد الميداني.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">3. مهلة الاعتراض وإغلاق البلاغات</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              يحق لمقدّم البلاغ خلال 7 أيام تقويمية من تحديث حالة البلاغ إلى «مُعالج» أو «مرفوض» تقديم اعتراض رسمي لإعادة الفحص. وفي حال انقضاء المهلة دون اعتراض، يُغلق البلاغ تلقائياً لأغراض الأرشفة والقياس التشغيلي.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#142D4E]">4. التوافر وتعديل الضوابط</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              تعمل الجهات التشغيلية على تحسين سرعة الاستجابة وفق أولويات الخطورة والموارد الميدانية، وتحتفظ إدارة المنصة بحق تعليق الحسابات المسيئة للاستخدام لحماية جودة الخدمة العامة.
            </p>
          </section>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/privacy"
              className="text-xs font-bold text-[#0891B2] hover:text-[#0E7490] underline"
            >
              الاطلاع على سياسة الخصوصية
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#0891B2] hover:bg-[#0E7490] px-5 py-2.5 text-xs font-bold text-white transition-colors"
            >
              إنشاء حساب مواطن
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
