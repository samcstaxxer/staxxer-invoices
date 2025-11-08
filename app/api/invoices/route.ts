import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status");

  const statuses = statusFilter
    ? statusFilter.split(",").map((value) => value.trim()).filter(Boolean)
    : undefined;

  const invoices = await prisma.invoiceUpload.findMany({
    where: statuses ? { status: { in: statuses } } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      parsed: true,
    },
    take: 100,
  });

  return NextResponse.json({ invoices });
}

