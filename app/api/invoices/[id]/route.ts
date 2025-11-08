import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";
import { normalizedInvoiceSchema } from "@/lib/validation";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";
import { getPublicUrl } from "@/server/storage/s3";

type RouteParams = {
  params: {
    id: string;
  };
};

export async function GET(_request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invoice = await prisma.invoiceUpload.findUnique({
    where: { id: params.id },
    include: {
      parsed: true,
      _count: {
        select: {
          parsed: true,
        },
      },
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const audit = await prisma.auditLog.findMany({
    where: { entity: "invoice", entityId: params.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      actor: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return NextResponse.json({
    invoice,
    audit,
  });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const upload = await prisma.invoiceUpload.findUnique({
    where: { id: params.id },
    include: { parsed: true },
  });

  if (!upload || !upload.parsed) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsedBody = normalizedInvoiceSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json({ error: parsedBody.error.format() }, { status: 422 });
  }

  const existing = (upload.parsed.normalized ?? {}) as NormalizedInvoice;
  const updatedNormalized: NormalizedInvoice = {
    ...existing,
    ...parsedBody.data,
    originalFileUrl:
      parsedBody.data.originalFileUrl ??
      existing.originalFileUrl ??
      getPublicUrl(upload.storageKey),
  };

  const diff = computeDiff(existing, updatedNormalized);

  await prisma.parsedInvoice.update({
    where: { id: upload.parsed.id },
    data: {
      normalized: updatedNormalized,
      reviewedById: session.user.id,
      reviewedAt: new Date(),
    },
  });

  await prisma.invoiceUpload.update({
    where: { id: upload.id },
    data: {
      status: "parsed",
    },
  });

  await writeAuditLog({
    entity: "invoice",
    entityId: upload.id,
    action: "update",
    actorId: session.user.id,
    diff,
  });

  return NextResponse.json({
    invoice: {
      ...upload,
      status: "parsed",
      parsed: {
        ...upload.parsed,
        normalized: updatedNormalized,
      },
    },
  });
}

function computeDiff(previous: NormalizedInvoice, next: NormalizedInvoice) {
  const diff: Record<string, { before: unknown; after: unknown }> = {};

  const keys = new Set([...Object.keys(previous ?? {}), ...Object.keys(next ?? {})]);

  keys.forEach((key) => {
    const beforeValue = (previous as Record<string, unknown>)[key];
    const afterValue = (next as Record<string, unknown>)[key];

    if (!deepEqual(beforeValue, afterValue)) {
      diff[key] = { before: beforeValue, after: afterValue };
    }
  });

  return diff;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => deepEqual(item, b[index]));
  }

  if (isObject(a) && isObject(b)) {
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);
    if (aKeys.length !== bKeys.length) return false;
    return aKeys.every((key) => deepEqual(a[key], b[key]));
  }

  return false;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

