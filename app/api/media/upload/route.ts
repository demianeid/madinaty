import { NextRequest, NextResponse } from "next/server";
import { requireReportAccess, requireUser } from "@/lib/auth/guards";
import { processAndStoreMedia, MAX_FILE_SIZE_BYTES } from "@/lib/media/storage";
import { checkRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const rl = await checkRateLimit({
      key: `media-upload:${user.id}`,
      limit: 20,
      windowSeconds: 600,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "تم تجاوز الحد المسموح لرفع الصور مؤقتاً. يرجى الانتظار قليلاً." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawReportId = formData.get("reportId");
    const reportId = typeof rawReportId === "string" && rawReportId.trim() ? rawReportId.trim() : null;

    if (reportId) {
      await requireReportAccess(reportId, "UPDATE");
    }

    if (!file) {
      return NextResponse.json({ success: false, error: "لم يتم تحديد أي ملف للرفع." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "حجم الصورة يتجاوز الحد المسموح به (5 ميجابايت)." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process image: validate magic bytes, re-encode, strip all EXIF/GPS metadata
    const processed = await processAndStoreMedia(buffer, file.type);

    // Persist media metadata in database
    const media = await prisma.reportMedia.create({
      data: {
        reportId,
        storageProvider: processed.storageProvider,
        storageKey: processed.storageKey,
        mimeType: processed.mimeType,
        sizeBytes: processed.sizeBytes,
        width: processed.width ?? null,
        height: processed.height ?? null,
        sha256: processed.sha256,
        uploadedById: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      media: {
        id: media.id,
        storageKey: media.storageKey,
        mimeType: media.mimeType,
        sizeBytes: media.sizeBytes,
        width: media.width,
        height: media.height,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "فشل رفع ومعالجة الصورة.";
    const status = (error as { status?: number }).status || 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
