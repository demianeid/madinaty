import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { UserRole } from "@prisma/client";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await requireUser();

    // Query report by id OR publicReference
    const report = await prisma.report.findFirst({
      where: {
        OR: [{ id }, { publicReference: id.toUpperCase() }],
        deletedAt: null,
      },
      include: {
        category: true,
        authority: true,
        serviceArea: {
          select: { id: true, nameAr: true, sector: true },
        },
        media: {
          select: {
            id: true,
            storageKey: true,
            mimeType: true,
            isResolutionPhoto: true,
            createdAt: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            fromStatus: true,
            toStatus: true,
            reason: true,
            actorType: true,
            createdAt: true,
            metadata: true,
            changedBy: {
              select: { id: true, name: true, role: true },
            },
          },
        },
        createdBy: {
          select: { id: true, name: true, email: true, phoneNumber: true, role: true },
        },
        updates: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            body: true,
            createdAt: true,
            isPublic: true,
            author: { select: { name: true, role: true } },
          },
        },
        internalNotes: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            body: true,
            createdAt: true,
            author: { select: { name: true, role: true } },
          },
        },
        appeals: {
          orderBy: { createdAt: "desc" },
        },
        ratings: true,
      },
    });

    if (!report) {
      return NextResponse.json({ success: false, error: "البلاغ غير موجود." }, { status: 404 });
    }

    // IDOR / Access Control Validation
    const isReporter = report.createdById === user.id;
    let hasAuthorityAccess = user.role === UserRole.ADMIN;

    if (user.role === UserRole.CITIZEN) {
      if (!isReporter) {
        return NextResponse.json(
          { success: false, error: "لا تملك صلاحية عرض هذا البلاغ." },
          { status: 403 }
        );
      }
    } else if (user.role === UserRole.STAFF) {
      if (report.authorityId) {
        const membership = await prisma.authorityMembership.findUnique({
          where: {
            userId_authorityId: {
              userId: user.id,
              authorityId: report.authorityId,
            },
          },
        });
        hasAuthorityAccess = Boolean(membership && membership.isActive);
      } else {
        hasAuthorityAccess = true;
      }

      // Allow staff to view their own submitted reports even if routed to another authority
      if (!isReporter && !hasAuthorityAccess) {
        return NextResponse.json(
          { success: false, error: "هذا البلاغ يتبع جهة أخرى خارج نطاق اختصاصك." },
          { status: 403 }
        );
      }
    }

    // Sanitize: Reporters without operational authority scope must NEVER receive internal notes or changedBy identities
    if (!hasAuthorityAccess) {
      // @ts-expect-error sanitize internal notes
      delete report.internalNotes;
      // Strip changedBy from each status history entry
      if (Array.isArray(report.statusHistory)) {
        // @ts-expect-error sanitize changedBy
        report.statusHistory = report.statusHistory.map((h) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { changedBy: _cb, ...rest } = h;
          return rest;
        });
      }
    }

    return NextResponse.json({ success: true, report, canOperate: hasAuthorityAccess });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "فشل جلب تفاصيل البلاغ.";
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
