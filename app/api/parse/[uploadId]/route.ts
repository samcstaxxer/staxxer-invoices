import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";
import { getActiveParser } from "@/lib/parsers/index";
import { parseQueue } from "@/lib/queue";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";
import { downloadFromStorage, getPublicUrl } from "@/server/storage/s3";

type RouteParams = {
  params: {
    uploadId: string;
  };
};

export async function POST(_request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const upload = await prisma.invoiceUpload.findUnique({
    where: { id: params.uploadId },
    include: {
      parsed: true,
    },
  });

  if (!upload) {
    return NextResponse.json({ error: "Upload not found" }, { status: 404 });
  }

  await prisma.invoiceUpload.update({
    where: { id: upload.id },
    data: {
      status: "parsing",
      error: null,
    },
  });

  const parser = await getActiveParser();

  try {
    const { buffer } = await downloadFromStorage(upload.storageKey);
    const result = await parseQueue.enqueue(() =>
      parser.parse(buffer, upload.mimeType, {
        filename: upload.filename,
      }),
    );

    const normalized = withOriginalFileUrl(result.normalized, upload.storageKey);
    const confidence = deriveConfidence(normalized);

    const parsedInvoice = await prisma.parsedInvoice.upsert({
      where: { uploadId: upload.id },
      update: {
        providerRaw: result.providerRaw,
        normalized,
        confidence,
        reviewedById: null,
        reviewedAt: null,
      },
      create: {
        uploadId: upload.id,
        providerRaw: result.providerRaw,
        normalized,
        confidence,
      },
    });

    await prisma.invoiceUpload.update({
      where: { id: upload.id },
      data: {
        status: "needs_review",
        provider: parser.name,
        updatedAt: new Date(),
      },
    });

    await writeAuditLog({
      entity: "invoice",
      entityId: upload.id,
      action: "parse",
      actorId: session.user.id,
      diff: {
        normalized,
      },
    });

    return NextResponse.json({
      uploadId: upload.id,
      status: "needs_review",
      parsed: parsedInvoice,
    });
  } catch (error) {
    console.error("Invoice parsing failed", error);

    await prisma.invoiceUpload.update({
      where: { id: upload.id },
      data: {
        status: "failed",
        error: error instanceof Error ? error.message : "Parsing failed",
      },
    });

    await writeAuditLog({
      entity: "invoice",
      entityId: upload.id,
      action: "error",
      actorId: session.user.id,
      diff: {
        message: error instanceof Error ? error.message : String(error),
      },
    });

    return NextResponse.json({ error: "Parsing failed" }, { status: 500 });
  }
}

function withOriginalFileUrl(normalized: NormalizedInvoice, storageKey: string): NormalizedInvoice {
  return {
    ...normalized,
    originalFileUrl: getPublicUrl(storageKey),
  };
}

function deriveConfidence(normalized: NormalizedInvoice): number | null {
  const values = normalized.confidenceByField
    ? Object.values(normalized.confidenceByField).filter((value): value is number => typeof value === "number")
    : [];

  if (!values.length) {
    return null;
  }

  const total = values.reduce((acc, value) => acc + value, 0);
  return Number((total / values.length).toFixed(3));
}

