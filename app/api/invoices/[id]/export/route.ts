import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";

type RouteParams = {
  params: {
    id: string;
  };
};

export async function POST(_request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invoice = await prisma.invoiceUpload.findUnique({
    where: { id: params.id },
    include: { parsed: true },
  });

  if (!invoice || !invoice.parsed) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const normalized = (invoice.parsed.normalized ?? {}) as NormalizedInvoice;

  const exportPayload = {
    version: "staxxer.v1",
    invoiceId: invoice.id,
    supplier: {
      name: normalized.supplierName ?? "",
      vatId: normalized.supplierVatId ?? null,
      country: normalized.supplierCountry ?? null,
    },
    amounts: {
      subtotal: normalized.subtotal ?? 0,
      tax: normalized.taxTotal ?? 0,
      total: normalized.grandTotal ?? 0,
      currency: normalized.currency ?? "EUR",
    },
    lines: normalized.lines ?? [],
    metadata: {
      issueDate: normalized.issueDate ?? null,
      dueDate: normalized.dueDate ?? null,
      reference: normalized.reference ?? null,
    },
  };

  await prisma.parsedInvoice.update({
    where: { id: invoice.parsed.id },
    data: {
      exportPayload,
    },
  });

  await prisma.invoiceUpload.update({
    where: { id: invoice.id },
    data: {
      status: "exported",
    },
  });

  await writeAuditLog({
    entity: "invoice",
    entityId: invoice.id,
    action: "export",
    actorId: session.user.id,
    diff: exportPayload,
  });

  return NextResponse.json({ exportPayload });
}

