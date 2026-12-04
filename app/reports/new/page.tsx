"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSession } from "@/lib/auth/auth-client";
import { MadinatyLogo } from "@/components/ui/madinaty-logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Skeleton, NewReportFormSkeleton } from "@/components/ui/skeleton";
import {
  ALEXANDRIA_DISTRICTS,
  ALEXANDRIA_SECTORS,
  findNearestAlexandriaDistrict,
} from "@/lib/alexandria/sectors";
import { isCoordinatesInBounds } from "@/lib/reports/bounds";

const LeafletMap = dynamic(
  () => import("@/components/maps/leaflet-map").then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[310px] w-full rounded-2xl" />,
  }
);

interface CategoryOption {
  id: string;
  key: string;
  labelAr: string;
  descriptionAr: string | null;
}

interface UploadedMediaItem {
  id: string;
  storageKey: string;
  mimeType: string;
  previewUrl: string;
  isInvalid?: boolean;
}

function CategoryIcon({ categoryKey, active }: { categoryKey: string; active: boolean }) {
  const cls = `w-5 h-5 shrink-0 transition-colors ${
    active ? "text-[#0891B2]" : "text-slate-400 group-hover:text-[#0891B2]"
  }`;

  switch (categoryKey) {
    case "sewage-flooding":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 15c2.4 0 2.4-2 4.8-2s2.4 2 4.8 2 2.4-2 4.8-2 2.4 2 4.6 2M3 19c2.4 0 2.4-2 4.8-2s2.4 2 4.8 2 2.4-2 4.8-2 2.4 2 4.6 2M12 3v6m0 0l-2.5-2.5M12 9l2.5-2.5" />
        </svg>
      );
    case "water-pipeline-burst":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 3.5c-3.5 4.2-6 7.4-6 10.5a6 6 0 1012 0c0-3.1-2.5-6.3-6-10.5z" />
        </svg>
      );
    case "waste-accumulation":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      );
    case "street-lighting-faults":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      );
    case "pavement-road-hazards":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
        </svg>
      );
    case "coastal-corniche-issues":
    default:
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 17c2.4 0 2.4-1.5 4.8-1.5S10.2 17 12.6 17s2.4-1.5 4.8-1.5S19.8 17 21 17M4 12l4-6 4 4 3-3 5 5" />
        </svg>
      );
  }
}

export default function NewReportPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = useSession();

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState(31.2001);
  const [longitude, setLongitude] = useState(29.9187);
  const [addressText, setAddressText] = useState("");
  const [uploadedMedia, setUploadedMedia] = useState<UploadedMediaItem[]>([]);

  // UI State
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showManualCoords, setShowManualCoords] = useState(false);
  const [touchedTitle, setTouchedTitle] = useState(false);
  const [touchedDescription, setTouchedDescription] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdReference, setCreatedReference] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // AI Real-time Image Pre-Validation State
  const [mediaValidationState, setMediaValidationState] = useState<{
    isChecking: boolean;
    isInvalid: boolean;
    invalidImageIndices?: number[];
    verdict?: "VALID" | "INVALID" | "UNCERTAIN";
    notice: string | null;
  }>({
    isChecking: false,
    isInvalid: false,
    invalidImageIndices: [],
    verdict: undefined,
    notice: null,
  });

  // AI Auto-Switched Category — stores previous value for undo
  const [categoryAutoSwitch, setCategoryAutoSwitch] = useState<{
    prevId: string;
    prevLabel: string;
    newLabel: string;
  } | null>(null);

  // Require authentication
  useEffect(() => {
    if (!sessionLoading && !session?.user) {
      router.push("/login?redirect=/reports/new");
    }
  }, [session, sessionLoading, router]);

  // Load categories
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.categories.length > 0) {
          setCategories(data.categories);
          setCategoryId(data.categories[0].id);
        }
      })
      .catch(() => {
        setErrorMessage("تعذر تحميل تصنيفات البلاغات من الخادم.");
      })
      .finally(() => setCategoriesLoading(false));
  }, []);

  // Pre-check uploaded images using Gemini AI
  const runMediaPreCheck = async (mediaList: UploadedMediaItem[], overrideCategoryId?: string) => {
    if (mediaList.length === 0) {
      setMediaValidationState({
        isChecking: false,
        isInvalid: false,
        invalidImageIndices: [],
        notice: null,
      });
      setCategoryAutoSwitch(null);
      return;
    }

    const currentCatId = overrideCategoryId || categoryId;

    setMediaValidationState({
      isChecking: true,
      isInvalid: false,
      invalidImageIndices: [],
      notice:
        mediaList.length > 1
          ? `جاري الفحص الذكي لجميع الصور المرفقة (${mediaList.length} صور) والتأكد من مطابقتها وتصنيفها...`
          : "جاري الفحص الذكي للصورة والتأكد من مطابقتها للبلاغات البلدية...",
    });

    try {
      const res = await fetch("/api/ai/pre-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaIds: mediaList.map((m) => m.id),
          title,
          description,
          categoryId: currentCatId,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.verdict === "INVALID") {
          const rawIndices: number[] = Array.isArray(data.invalidImageIndices)
            ? data.invalidImageIndices
            : [];
          const invalidIndices = rawIndices.length > 0 ? rawIndices : [1];

          setMediaValidationState({
            isChecking: false,
            isInvalid: true,
            invalidImageIndices: invalidIndices,
            verdict: "INVALID",
            notice: data.reason,
          });

          setUploadedMedia((prev) =>
            prev.map((item, idx) => ({
              ...item,
              isInvalid: invalidIndices.includes(idx + 1),
            }))
          );

          setCategoryAutoSwitch(null);
        } else if (data.verdict === "UNCERTAIN") {
          setMediaValidationState({
            isChecking: false,
            isInvalid: false,
            invalidImageIndices: [],
            verdict: "UNCERTAIN",
            notice: `تعذر اكتمال الفحص الآلي اللحظي للصورة (${data.reason}). يمكنك إرسال البلاغ وسيتم تدقيقه يدوياً بواسطة فريق البلدية.`,
          });
          setUploadedMedia((prev) => prev.map((item) => ({ ...item, isInvalid: false })));
          setCategoryAutoSwitch(null);
        } else {
          setMediaValidationState({
            isChecking: false,
            isInvalid: false,
            invalidImageIndices: [],
            verdict: "VALID",
            notice:
              mediaList.length > 1
                ? `تم التحقق: جميع الصور المرفقة (${mediaList.length} صور) مطابقة لبلاغ بلدي معتمد (${data.reason})`
                : `تم التحقق: الصورة مطابقة لبلاغ بلدي معتمد (${data.reason})`,
          });
          setUploadedMedia((prev) => prev.map((item) => ({ ...item, isInvalid: false })));

          if (data.isMismatch && data.suggestedCategory) {
            const prevLabel =
              categories.find((c) => c.id === currentCatId)?.labelAr ||
              data.currentCategory?.labelAr ||
              "التصنيف السابق";
            setCategoryId(data.suggestedCategory.id);
            setCategoryAutoSwitch({
              prevId: currentCatId,
              prevLabel,
              newLabel: data.suggestedCategory.labelAr,
            });
          } else {
            setCategoryAutoSwitch(null);
          }
        }
      } else {
        setMediaValidationState({
          isChecking: false,
          isInvalid: false,
          invalidImageIndices: [],
          verdict: undefined,
          notice: null,
        });
        setCategoryAutoSwitch(null);
      }
    } catch {
      setMediaValidationState({
        isChecking: false,
        isInvalid: false,
        invalidImageIndices: [],
        verdict: undefined,
        notice: null,
      });
      setCategoryAutoSwitch(null);
    }
  };

  const processFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    if (uploadedMedia.length + fileArray.length > 5) {
      setErrorMessage("الحد الأقصى المسموح به هو 5 صور لكل بلاغ.");
      return;
    }

    setIsUploading(true);
    setErrorMessage("");

    const newUploaded: UploadedMediaItem[] = [];

    try {
      for (const file of fileArray) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setErrorMessage(`الملف "${file.name}" غير مدعوم. يُسمح فقط بصور JPG وPNG وWebP.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setErrorMessage(`الملف "${file.name}" يتجاوز 5 ميجابايت.`);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/media/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (data.success && data.media) {
          newUploaded.push({
            id: data.media.id,
            storageKey: data.media.storageKey,
            mimeType: data.media.mimeType,
            previewUrl: `/api/media/${data.media.id}`,
          });
        } else {
          setErrorMessage(data.error || "فشل رفع إحدى الصور.");
        }
      }

      if (newUploaded.length > 0) {
        const updatedList = [...uploadedMedia, ...newUploaded];
        setUploadedMedia(updatedList);
        runMediaPreCheck(updatedList);
      }
    } catch {
      setErrorMessage("حدث خطأ في الاتصال أثناء رفع الصور.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await processFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading || uploadedMedia.length >= 5) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveMedia = (mediaId: string) => {
    const updatedList = uploadedMedia.filter((m) => m.id !== mediaId);
    setUploadedMedia(updatedList);
    runMediaPreCheck(updatedList);
  };

  const handleCategorySelect = (newCatId: string) => {
    setCategoryId(newCatId);
    setCategoryAutoSwitch(null);
    if (uploadedMedia.length > 0 && !mediaValidationState.isInvalid && !mediaValidationState.isChecking) {
      runMediaPreCheck(uploadedMedia, newCatId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setTouchedTitle(true);
    setTouchedDescription(true);

    if (!categoryId) {
      setErrorMessage("يرجى اختيار تصنيف البلاغ قبل الإرسال.");
      return;
    }

    if (title.trim().length < 5) {
      setErrorMessage("يجب أن يكون عنوان البلاغ 5 أحرف على الأقل.");
      return;
    }

    if (description.trim().length < 5) {
      setErrorMessage("يرجى كتابة وصف مختصر للمشكلة (5 أحرف على الأقل).");
      return;
    }

    if (mediaValidationState.isInvalid) {
      setErrorMessage(
        "لا يمكن إرسال البلاغ بصور غير مطابقة للأعطال البلدية. يرجى حذف الصورة غير المطابقة وإرفاق صورة حقيقية للعطل."
      );
      return;
    }

    if (uploadedMedia.length === 0) {
      setErrorMessage("يرجى إرفاق صورة واحدة على الأقل توثق المشكلة البلدية لتمكين الفحص الذكي وإتمام الإرسال.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        categoryId,
        description: description.trim(),
        latitude: Number(latitude),
        longitude: Number(longitude),
        addressText: addressText.trim(),
        mediaIds: uploadedMedia.map((m) => m.id),
      };

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        setErrorMessage(data.error || "فشل تقديم البلاغ.");
      } else {
        setCreatedReference(data.report.publicReference);
      }
    } catch {
      setErrorMessage("حدث خطأ أثناء حفظ البلاغ. يرجى المحاولة لاحقاً.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const detectedDistrict = findNearestAlexandriaDistrict(latitude, longitude);
  const detectedSector = ALEXANDRIA_SECTORS[detectedDistrict.sector];
  const isLocationInBounds = isCoordinatesInBounds(latitude, longitude);
  const titleValid = title.trim().length >= 5;
  const descriptionValid = description.trim().length >= 5;
  const mediaReady =
    uploadedMedia.length > 0 && !mediaValidationState.isChecking && !mediaValidationState.isInvalid;
  const selectedCategory = categories.find((c) => c.id === categoryId);

  if (sessionLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900" dir="rtl">
        <header className="h-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-20 shadow-xs">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <MadinatyLogo variant="dark" className="h-8 w-auto object-contain" />
            </Link>
            <div className="h-5 w-[1px] bg-slate-200 mx-1 hidden sm:block" />
            <span className="text-xs sm:text-sm font-bold text-slate-800">تقديم بلاغ جديد</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-slate-100 animate-pulse" />
            <div className="h-8 w-24 rounded-xl bg-slate-100 animate-pulse" />
          </div>
        </header>
        <main className="flex-1 container mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <NewReportFormSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900" dir="rtl">
      {/* Light Top Navigation Bar */}
      <header className="h-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group transition-opacity hover:opacity-90">
            <MadinatyLogo variant="dark" priority className="h-8 w-auto object-contain" />
          </Link>
          <div className="h-5 w-[1px] bg-slate-200 mx-1 hidden sm:block" />
          <span className="text-xs sm:text-sm font-bold text-slate-800 hidden sm:inline">
            تقديم بلاغ جديد
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-cyan-50 hover:text-[#0891B2] hover:border-cyan-200 text-xs font-bold text-slate-700 transition-all shadow-xs"
          >
            <svg className="w-3.5 h-3.5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
            <span>لوحة التحكم</span>
          </Link>

          <NotificationBell variant="light" />

          {session?.user && (
            <Link
              href="/settings"
              title="الإعدادات والملف الشخصي"
              className="flex items-center gap-2 rounded-xl bg-slate-50 hover:bg-cyan-50/70 border border-slate-200/80 hover:border-cyan-200 px-2.5 py-1 text-xs transition-colors"
            >
              <div className="h-6 w-6 rounded-full bg-[#0891B2] text-white flex items-center justify-center font-bold text-[11px]">
                {session.user.name?.[0]?.toUpperCase() || session.user.email?.[0]?.toUpperCase() || "م"}
              </div>
              <span className="font-semibold text-slate-800 hidden sm:inline max-w-[130px] truncate">
                {session.user.name || session.user.email}
              </span>
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 container mx-auto max-w-6xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
        {createdReference ? (
          /* Success Screen */
          <div className="max-w-xl mx-auto rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-10 text-center shadow-civic-2">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#142D4E] mb-2">
              تم استلام بلاغك بنجاح!
            </h1>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              تم توجيه البلاغ للجهة المختصة وفحصه بالذكاء الاصطناعي وبدء إجراءات التدقيق والمتابعة الميدانية.
            </p>

            <div className="mx-auto max-w-xs rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 mb-6">
              <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                الرمز المرجعي العام للبلاغ
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-xl font-black text-[#0891B2] tracking-wider" dir="ltr">
                  {createdReference}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(createdReference);
                      setCopiedRef(true);
                      setTimeout(() => setCopiedRef(false), 2000);
                    } catch {
                      // ignore
                    }
                  }}
                  title="نسخ الرمز المرجعي"
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-cyan-50 text-slate-500 hover:text-[#0891B2] transition-colors cursor-pointer"
                >
                  {copiedRef ? (
                    <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={`/reports/${createdReference}`}
                className="w-full sm:w-auto rounded-xl bg-[#0891B2] hover:bg-[#0E7490] active:bg-[#155E75] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors"
              >
                متابعة تفاصيل البلاغ
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-[#142D4E] hover:bg-slate-50 transition-colors"
              >
                العودة للوحة التحكم
              </Link>
            </div>
          </div>
        ) : (
          /* ── 2-COLUMN REPORT CREATION WORKSPACE ── */
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Page Heading Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-civic-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 px-3 py-1 text-[11px] font-bold text-[#0E7490] mb-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2]" />
                  <span>بلاغ جديد</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142D4E]">
                  تسجيل بلاغ بلدي أو بيئي
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  أرفق صورة المشكلة وحدد موقعها على الخريطة ليتم فرزها وتوجيهها آلياً للجهة المختصة.
                </p>
              </div>

              {/* Compact 3-Step Indicator */}
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    mediaReady
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                >
                  <span className="font-mono font-bold">1</span>
                  <span>الصورة</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    titleValid && descriptionValid && Boolean(categoryId)
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                >
                  <span className="font-mono font-bold">2</span>
                  <span>التفاصيل</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    isLocationInBounds
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-amber-50 border-amber-200 text-amber-700"
                  }`}
                >
                  <span className="font-mono font-bold">3</span>
                  <span>الموقع</span>
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5 shadow-xs">
                <svg className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="font-semibold leading-relaxed">{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* ── RIGHT COLUMN (7 Cols): Photos First + Category Cards + Title/Description ── */}
              <div className="lg:col-span-7 space-y-6">
                {/* STEP 1: Photos Upload & AI Pre-Check */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-civic-1 space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="h-7 w-7 rounded-xl bg-[#0891B2] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <div>
                        <h2 className="text-sm font-bold text-[#142D4E]">
                          صورة المشكلة <span className="text-rose-500">*</span>
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          ارفع صورة واضحة للمشكلة ليتم مراجعتها وتحديد التصنيف تلقائياً (حتى 5 صور)
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 shrink-0">
                      {uploadedMedia.length} / 5
                    </span>
                  </div>

                  {/* AI Real-time Image Inspection Status */}
                  {mediaValidationState.isChecking ? (
                    <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-sky-50/60 p-4 shadow-xs overflow-hidden relative">
                      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#0891B2] to-transparent animate-[shimmer_1.8s_ease-in-out_infinite]" />
                      <div className="flex items-center gap-3 mb-3">
                        <div className="relative shrink-0 w-9 h-9">
                          <div className="absolute inset-0 rounded-full bg-[#0891B2]/25 animate-ping" />
                          <div className="relative w-9 h-9 rounded-full bg-[#0891B2] flex items-center justify-center shadow-sm">
                            <svg className="w-4 h-4 text-white animate-spin" viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                              <path className="opacity-85" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-[#142D4E]">
                            تحليل الصور بالذكاء الاصطناعي
                          </p>
                          <p className="text-[11px] text-[#0E7490] mt-0.5">
                            {uploadedMedia.length > 1
                              ? `جاري معالجة ${uploadedMedia.length} صور — قد يستغرق 5-8 ثوانٍ`
                              : "جاري معالجة الصورة — قد يستغرق 3-5 ثوانٍ"}
                          </p>
                        </div>
                      </div>

                      {uploadedMedia.length > 0 && (
                        <div className="grid grid-cols-5 gap-2">
                          {uploadedMedia.map((media, idx) => (
                            <div
                              key={media.id}
                              className="relative aspect-square rounded-lg overflow-hidden border border-cyan-200 bg-slate-100"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={media.previewUrl}
                                alt={`#${idx + 1}`}
                                className="w-full h-full object-cover opacity-60"
                              />
                              <div
                                className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-[scanline_1.5s_ease-in-out_infinite]"
                                style={{ animationDelay: `${idx * 0.18}s` }}
                              />
                              <span className="absolute top-1 left-1 text-[9px] font-mono font-bold bg-[#142D4E]/80 text-white rounded px-1">
                                #{idx + 1}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    mediaValidationState.notice && (
                      <div
                        className={`rounded-2xl p-4 text-xs sm:text-sm border transition-all ${
                          mediaValidationState.isInvalid
                            ? "bg-rose-50 border-rose-300 text-rose-900"
                            : mediaValidationState.verdict === "UNCERTAIN"
                            ? "bg-amber-50/80 border-amber-200 text-amber-900"
                            : "bg-emerald-50 border-emerald-200 text-emerald-800"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="shrink-0 mt-0.5">
                            {mediaValidationState.isInvalid ? (
                              <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                            ) : mediaValidationState.verdict === "UNCERTAIN" ? (
                              <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold leading-relaxed">{mediaValidationState.notice}</p>
                            {mediaValidationState.isInvalid && (
                              <p className="mt-1 text-xs text-rose-700 leading-relaxed font-semibold">
                                تم إيقاف إرسال البلاغ مؤقتاً. احذف الصورة غير المطابقة ثم أرفق صورة واضحة للمشكلة البلدية.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  )}

                  {/* Uploaded Photos Grid */}
                  {!mediaValidationState.isChecking && uploadedMedia.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {uploadedMedia.map((media, idx) => {
                        const imageIndex = idx + 1;
                        const isThisImageInvalid = Boolean(
                          media.isInvalid ||
                            (mediaValidationState.isInvalid &&
                              mediaValidationState.invalidImageIndices?.includes(imageIndex))
                        );
                        const isCheckPassed =
                          !mediaValidationState.isChecking &&
                          mediaValidationState.verdict === "VALID" &&
                          !isThisImageInvalid;

                        return (
                          <div
                            key={media.id}
                            className={`relative group rounded-xl overflow-hidden border aspect-square transition-all ${
                              isThisImageInvalid
                                ? "border-2 border-rose-500 ring-2 ring-rose-200 bg-rose-50/40"
                                : isCheckPassed
                                ? "border-2 border-emerald-500/80 ring-1 ring-emerald-200 bg-emerald-50/20"
                                : "border-slate-200 bg-slate-100"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={media.previewUrl}
                              alt={`مرفق البلاغ #${imageIndex}`}
                              className="w-full h-full object-cover"
                            />

                            <span className="absolute top-1.5 left-1.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-mono font-bold px-1.5 py-0.5 z-10">
                              #{imageIndex}
                            </span>

                            {isThisImageInvalid && (
                              <span className="absolute bottom-1 right-1 left-1 text-center bg-rose-600 text-white text-[10px] font-bold py-1 px-1 rounded shadow-sm z-10">
                                غير مطابقة (احذفها)
                              </span>
                            )}

                            {isCheckPassed && (
                              <span className="absolute bottom-1 right-1 left-1 text-center bg-emerald-600/90 text-white text-[10px] font-semibold py-0.5 rounded z-10">
                                مطابقة
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveMedia(media.id)}
                              aria-label={`حذف الصورة رقم ${imageIndex}`}
                              className={`absolute top-1.5 right-1.5 rounded-full p-1.5 z-10 transition-all cursor-pointer ${
                                isThisImageInvalid
                                  ? "bg-rose-600 text-white shadow-md ring-2 ring-white hover:bg-rose-700"
                                  : "bg-slate-900/75 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-rose-600"
                              }`}
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Neutral Drag & Drop Upload Box */}
                  {uploadedMedia.length < 5 && (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                        isDragging
                          ? "border-[#0891B2] bg-cyan-50/70"
                          : "border-slate-300 bg-slate-50/60 hover:border-[#0891B2] hover:bg-cyan-50/30"
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                      />
                      <div className="space-y-2 pointer-events-none">
                        <div className="mx-auto h-11 w-11 rounded-xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-center text-[#0891B2]">
                          {isUploading ? (
                            <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                              <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#142D4E]">
                          {isUploading
                            ? "جاري رفع الصورة وإزالة بيانات الخصوصية..."
                            : uploadedMedia.length === 0
                            ? "اسحب الصورة هنا أو اضغط لاختيار صورة للمشكلة (مطلوب)"
                            : "اسحب أو اضغط لإضافة المزيد من الصور"}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          JPG, PNG, WebP بحد أقصى 5MB لكل صورة — يتم فحصها بالذكاء الاصطناعي وتجريد بيانات الكاميرا تلقائياً
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* STEP 2: Category Visual Cards + Title + Description */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-civic-1 space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                    <span className="h-7 w-7 rounded-xl bg-[#0891B2] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-[#142D4E]">
                        تصنيف المشكلة وتفاصيل البلاغ
                      </h2>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        اختر التصنيف الأقرب للمشكلة واكتب عنواناً ووصفاً مختصراً
                      </p>
                    </div>
                  </div>

                  {/* Category Cards */}
                  <div>
                    <label className="block text-xs font-bold text-[#142D4E] mb-2">
                      تصنيف المشكلة <span className="text-rose-500">*</span>
                    </label>

                    {categoriesLoading ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <Skeleton key={i} className="h-14 w-full rounded-xl" />
                        ))}
                      </div>
                    ) : (
                      <>
                        {/* Accessible synced native select (also preserves automated form/selector compatibility) */}
                        <select
                          aria-label="تصنيف المشكلة"
                          value={categoryId}
                          onChange={(e) => handleCategorySelect(e.target.value)}
                          className="sr-only"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.labelAr}
                            </option>
                          ))}
                        </select>

                        <div
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                          role="radiogroup"
                          aria-label="تصنيف المشكلة"
                        >
                          {categories.map((cat) => {
                            const active = categoryId === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => handleCategorySelect(cat.id)}
                                className={`group text-right flex items-center gap-3 rounded-xl border p-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2]/50 ${
                                  active
                                    ? "border-[#0891B2] bg-cyan-50/80 ring-1 ring-[#0891B2]/30 shadow-xs"
                                    : "border-slate-200 bg-white hover:border-cyan-200 hover:bg-slate-50/80"
                                }`}
                              >
                                <div
                                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${
                                    active
                                      ? "bg-white border-cyan-200"
                                      : "bg-slate-50 border-slate-200/80"
                                  }`}
                                >
                                  <CategoryIcon categoryKey={cat.key} active={active} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-xs font-bold leading-snug truncate ${
                                      active ? "text-[#0E7490]" : "text-[#142D4E]"
                                    }`}
                                  >
                                    {cat.labelAr}
                                  </p>
                                  {cat.descriptionAr && (
                                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                      {cat.descriptionAr}
                                    </p>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {selectedCategory?.descriptionAr && (
                          <p className="mt-2 text-[11px] text-slate-500 bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-100">
                            {selectedCategory.descriptionAr}
                          </p>
                        )}

                        {categoryAutoSwitch && (
                          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-cyan-50/70 border border-cyan-200/70 px-3 py-2 text-[11px] text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <svg className="w-4 h-4 text-[#0891B2] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              <span>
                                عدّل الفحص الذكي التصنيف إلى{" "}
                                <strong className="text-[#142D4E]">«{categoryAutoSwitch.newLabel}»</strong>
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCategoryId(categoryAutoSwitch.prevId);
                                setCategoryAutoSwitch(null);
                              }}
                              className="font-bold text-[#0E7490] hover:text-rose-700 underline underline-offset-2 transition-colors cursor-pointer shrink-0"
                            >
                              تراجع
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Title */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="report-title" className="text-xs font-bold text-[#142D4E]">
                        عنوان البلاغ <span className="text-rose-500">*</span>
                      </label>
                      <span
                        className={`text-[10px] font-semibold ${
                          titleValid ? "text-emerald-600" : "text-slate-400"
                        }`}
                      >
                        {titleValid ? "مكتمل" : `${title.trim().length} / 5 أحرف على الأقل`}
                      </span>
                    </div>
                    <input
                      id="report-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      onBlur={() => setTouchedTitle(true)}
                      placeholder="مثال: هبوط أسفلتي وتجمع مياه أمام مدرسة الحي"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#142D4E] focus:outline-none focus:ring-2 transition-colors ${
                        touchedTitle && !titleValid
                          ? "border-rose-300 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 focus:border-[#0891B2] focus:ring-[#0891B2]/20"
                      }`}
                    />
                    {touchedTitle && !titleValid && (
                      <p className="mt-1 text-[11px] text-rose-600 font-semibold">
                        يرجى إدخال عنوان لا يقل عن 5 أحرف.
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="report-description" className="text-xs font-bold text-[#142D4E]">
                        الوصف <span className="text-rose-500">*</span>
                      </label>
                      <span
                        className={`text-[10px] font-semibold ${
                          descriptionValid ? "text-emerald-600" : "text-slate-400"
                        }`}
                      >
                        {descriptionValid
                          ? `${description.trim().length} حرف`
                          : `${description.trim().length} / 5 أحرف على الأقل`}
                      </span>
                    </div>
                    <textarea
                      id="report-description"
                      required
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      onBlur={() => setTouchedDescription(true)}
                      placeholder="صف المشكلة باختصار... (مثال: كابل كهرباء مكشوف، حفرة عميقة، بالوعة مكسورة)"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#142D4E] focus:outline-none focus:ring-2 transition-colors ${
                        touchedDescription && !descriptionValid
                          ? "border-rose-300 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 focus:border-[#0891B2] focus:ring-[#0891B2]/20"
                      }`}
                    />
                    {touchedDescription && !descriptionValid && (
                      <p className="mt-1 text-[11px] text-rose-600 font-semibold">
                        يرجى كتابة وصف مختصر للمشكلة (5 أحرف على الأقل).
                      </p>
                    )}
                  </div>
                </section>
              </div>

              {/* ── LEFT COLUMN (5 Cols, Sticky on Desktop): Map + Auto-Detected District + Address + Submit ── */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                {/* STEP 3: Map & Location */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-civic-1 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="h-7 w-7 rounded-xl bg-[#0891B2] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <div>
                        <h2 className="text-sm font-bold text-[#142D4E]">
                          موقع المشكلة <span className="text-rose-500">*</span>
                        </h2>
                        <p className="text-[11px] text-slate-500">
                          انقر على الخريطة أو اختر الحي للانتقال السريع
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick District Jump */}
                  <div>
                    <label htmlFor="quick-district" className="block text-[11px] font-semibold text-slate-600 mb-1">
                      الانتقال السريع إلى حي بالإسكندرية
                    </label>
                    <select
                      id="quick-district"
                      value={detectedDistrict.id}
                      onChange={(e) => {
                        const target = ALEXANDRIA_DISTRICTS.find((d) => d.id === e.target.value);
                        if (target) {
                          setLatitude(Number(target.centerLat.toFixed(6)));
                          setLongitude(Number(target.centerLng.toFixed(6)));
                        }
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#142D4E] focus:border-[#0891B2] focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20 cursor-pointer"
                    >
                      {ALEXANDRIA_DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nameAr} — {ALEXANDRIA_SECTORS[d.sector].shortAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <LeafletMap
                    latitude={latitude}
                    longitude={longitude}
                    onChange={(lat, lng) => {
                      setLatitude(Number(lat.toFixed(6)));
                      setLongitude(Number(lng.toFixed(6)));
                    }}
                    height="310px"
                  />

                  {/* Live Auto-Detected District & Sector Pill */}
                  <div className="rounded-xl bg-cyan-50/70 border border-cyan-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <svg className="w-4 h-4 text-[#0891B2] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-slate-500">النطاق الجغرافي المكتشف</p>
                        <p className="text-xs font-bold text-[#142D4E] truncate">
                          {detectedDistrict.nameAr} • {detectedSector.labelAr}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Address Text + Manual Coords */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="report-address" className="text-[11px] font-semibold text-slate-600">
                        العنوان المكتوب أو المعلم القريب (اختياري)
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowManualCoords(!showManualCoords)}
                        className="text-[11px] font-semibold text-slate-500 hover:text-[#0891B2] underline cursor-pointer"
                      >
                        {showManualCoords ? "إخفاء الإحداثيات" : "تعديل الإحداثيات يدوياً"}
                      </button>
                    </div>

                    <input
                      id="report-address"
                      type="text"
                      value={addressText}
                      onChange={(e) => setAddressText(e.target.value)}
                      placeholder="اسم الشارع، رقم المبنى، أو أقرب معلم مشهور"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#142D4E] focus:border-[#0891B2] focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
                    />

                    {showManualCoords && (
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                            خط العرض (Latitude)
                          </label>
                          <input
                            type="number"
                            step="any"
                            value={latitude}
                            onChange={(e) => setLatitude(Number(e.target.value))}
                            dir="ltr"
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                            خط الطول (Longitude)
                          </label>
                          <input
                            type="number"
                            step="any"
                            value={longitude}
                            onChange={(e) => setLongitude(Number(e.target.value))}
                            dir="ltr"
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Readiness Checklist & Submit Card */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-civic-1 space-y-4">
                  <h3 className="text-xs font-bold text-[#142D4E]">ملخص جاهزية البلاغ</h3>

                  <ul className="grid grid-cols-2 gap-2 text-[11px]">
                    {[
                      { label: "صورة موثقة", ok: mediaReady },
                      { label: "تصنيف البلاغ", ok: Boolean(categoryId) },
                      { label: "العنوان والوصف", ok: titleValid && descriptionValid },
                      { label: "موقع ضمن النطاق", ok: isLocationInBounds },
                    ].map((item) => (
                      <li
                        key={item.label}
                        className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 border font-semibold ${
                          item.ok
                            ? "bg-emerald-50/70 border-emerald-200/80 text-emerald-700"
                            : "bg-slate-50 border-slate-200/80 text-slate-500"
                        }`}
                      >
                        {item.ok ? (
                          <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-slate-300 mx-0.5 shrink-0" />
                        )}
                        <span className="truncate">{item.label}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
                    <Link
                      href="/dashboard"
                      className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition-colors text-center"
                    >
                      إلغاء
                    </Link>

                    <button
                      type="submit"
                      disabled={
                        isSubmitting ||
                        isUploading ||
                        categoriesLoading ||
                        !categoryId ||
                        uploadedMedia.length === 0 ||
                        mediaValidationState.isChecking ||
                        mediaValidationState.isInvalid
                      }
                      className={`flex-1 rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-colors cursor-pointer ${
                        mediaValidationState.isInvalid
                          ? "bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 cursor-not-allowed"
                          : uploadedMedia.length === 0
                          ? "bg-slate-400 cursor-not-allowed disabled:opacity-75"
                          : "bg-[#0891B2] hover:bg-[#0E7490] active:bg-[#155E75] disabled:opacity-50"
                      }`}
                    >
                      {isSubmitting
                        ? "جاري الإرسال واعتماد البلاغ..."
                        : mediaValidationState.isChecking
                        ? "جاري الفحص الذكي للصور..."
                        : mediaValidationState.isInvalid
                        ? mediaValidationState.invalidImageIndices &&
                          mediaValidationState.invalidImageIndices.length > 0
                          ? `غير متاح (الصورة #${mediaValidationState.invalidImageIndices.join(" و ")} غير مطابقة)`
                          : "غير متاح (الصورة غير مطابقة)"
                        : uploadedMedia.length === 0
                        ? "أرفق صورة أولاً لإتمام الإرسال"
                        : "إرسال البلاغ الآن"}
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
