import { NextRequest, NextResponse } from "next/server";
import { requireReportAccess, requireUser } from "@/lib/auth/guards";
import { addInternalNote } from "@/lib/reports/service";
import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await requireReportAccess(id, "ADD_INTERNAL_NOTE");

    const notes = await prisma.internalNote.findMany({
      where: { reportId: id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        body: true,
        createdAt: true,
        author: { select: { name: true, email: true } },
      },
    });

    return NextResponse.json({ success: true, notes });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "فشل جلب الملاحظات.";
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

const noteSchema = z.object({
  body: z.string().min(3, "يجب إدخال نص الملاحظة (3 أحرف على الأقل)"),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const json = await req.json();

    const validated = noteSchema.parse(json);

    const note = await addInternalNote({
      reportId: id,
      body: validated.body,
      actor: user,
    });

    return NextResponse.json({ success: true, note }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "فشل إضافة الملاحظة الداخلية.";
    const status = (error as { status?: number }).status || 403;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
