import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { processExpiredAppealsCron } from "@/lib/reports/service";

function isAuthorizedCronRequest(req: NextRequest): { ok: boolean; misconfigured?: boolean } {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || cronSecret.length < 16) {
    return { ok: false, misconfigured: true };
  }

  const authHeader = req.headers.get("authorization") || "";
  const expectedHeader = `Bearer ${cronSecret}`;

  const actualBuf = Buffer.from(authHeader);
  const expectedBuf = Buffer.from(expectedHeader);
  if (actualBuf.length !== expectedBuf.length) {
    return { ok: false };
  }

  return { ok: crypto.timingSafeEqual(actualBuf, expectedBuf) };
}

async function handleCron(req: NextRequest) {
  try {
    const auth = isAuthorizedCronRequest(req);
    if (auth.misconfigured) {
      return NextResponse.json(
        { success: false, error: "لم يتم تهيئة CRON_SECRET على الخادم." },
        { status: 503 }
      );
    }
    if (!auth.ok) {
      return NextResponse.json(
        { success: false, error: "غير مصرح بتنفيذ مهام النظام المجدولة." },
        { status: 401 }
      );
    }

    const result = await processExpiredAppealsCron();

    return NextResponse.json({
      success: true,
      message: `تم فحص البلاغات المعالجة وإغلاق ${result.closedCount} بلاغاً لانقضاء مهلة الاعتراض.`,
      result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "فشل تنفيذ معالجة البلاغات منتهية المهلة.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Vercel Cron invokes scheduled endpoints via GET with Authorization: Bearer <CRON_SECRET>
export async function GET(req: NextRequest) {
  return handleCron(req);
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}
