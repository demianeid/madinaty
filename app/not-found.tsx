import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900" dir="rtl">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200/90 bg-white p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 border border-cyan-200 text-2xl font-black text-[#0891B2] font-mono">
            404
          </div>
          <h1 className="text-2xl font-black text-[#142D4E]">الصفحة المطلوبة غير موجودة</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            تعذر العثور على الصفحة التي تبحث عنها. ربما تم نقل الرابط أو لم يعد متاحاً.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-[#0891B2] hover:bg-[#0E7490] px-5 py-2.5 text-xs font-bold text-white transition-colors shadow-xs"
            >
              العودة للرئيسية
            </Link>
            <Link
              href="/track"
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition-colors"
            >
              الاستعلام عن بلاغ
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
