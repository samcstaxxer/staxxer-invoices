import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supplierSchema } from "@/lib/validation";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  const suppliers = await prisma.supplier.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { vatId: { contains: query, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { name: "asc" },
    take: 100,
  });

  return NextResponse.json({ suppliers });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = supplierSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: 422 });
  }

  const supplier = await prisma.supplier.create({
    data: {
      name: parsed.data.name,
      vatId: parsed.data.vatId ?? null,
      country: parsed.data.country ?? null,
      defaultGl: parsed.data.defaultGl ?? null,
      tags: parsed.data.tags ?? [],
    },
  });

  await writeAuditLog({
    entity: "supplier",
    entityId: supplier.id,
    action: "create",
    actorId: session.user.id,
    diff: supplier,
  });

  return NextResponse.json({ supplier }, { status: 201 });
}

