import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";
import { prisma } from "@/server/db";
import { getPublicUrl } from "@/server/storage/s3";
import { ReviewClient } from "./review-client";

type ReviewPageParams = {
  params: {
    id: string;
  };
};

export default async function ReviewPage({ params }: ReviewPageParams) {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const invoice = await prisma.invoiceUpload.findUnique({
    where: { id: params.id },
    include: {
      parsed: true,
    },
  });

  if (!invoice || !invoice.parsed) {
    notFound();
  }

  const normalized = (invoice.parsed.normalized ?? {}) as NormalizedInvoice;
  const normalizedWithUrl: NormalizedInvoice = {
    ...normalized,
    originalFileUrl: normalized.originalFileUrl ?? getPublicUrl(invoice.storageKey),
  };

  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: "asc" },
  });

  const audit = await prisma.auditLog.findMany({
    where: { entity: "invoice", entityId: invoice.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      actor: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return (
    <ReviewClient
      invoiceId={invoice.id}
      initialNormalized={normalizedWithUrl}
      suppliers={suppliers}
      audit={audit}
      downloadUrl={getPublicUrl(invoice.storageKey)}
    />
  );
}

