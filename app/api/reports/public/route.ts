import { NextRequest, NextResponse } from "next/server";
import { getPublicReportByReference } from "@/lib/reports/service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = await checkRateLimit({
      key: `public-track:${ip}`,
      limit: 20,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "تم تجاوز الحد المسموح للاستعلامات. يرجى الانتظار دقيقة واحدة." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const reference = req.nextUrl.searchParams.get("reference");

    if (!reference || reference.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "يرجى إدخال الرقم المرجعي للبلاغ (مثال: MD-XXXX-XXXX)." },
        { status: 400 }
      );
    }

    const report = await getPublicReportByReference(reference);

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          error: "لم يتم العثور على أي بلاغ مسجل بهذا الرمز المرجعي. يرجى التحقق من صحة الرمز.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "حدث خطأ أثناء الاستعلام عن البلاغ.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

