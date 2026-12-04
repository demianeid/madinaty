import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const { GET: authGet, POST: authPost } = toNextJsHandler(auth);

export const GET = authGet;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit({
    key: `auth-post:${ip}`,
    limit: 25,
    windowSeconds: 60,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "تم تجاوز الحد المسموح لمحاولات المصادقة. يرجى الانتظار دقيقة واحدة." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  return authPost(req);
}
