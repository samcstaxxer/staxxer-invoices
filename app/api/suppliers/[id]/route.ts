import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supplierSchema } from "@/lib/validation";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";

type RouteParams = {
  params: {
    id: string;
  };
};

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.supplier.findUnique({
    where: { id: params.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = supplierSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: 422 });
  }

  const updated = await prisma.supplier.update({
    where: { id: params.id },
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
    entityId: updated.id,
    action: "update",
    actorId: session.user.id,
    diff: {
      before: existing,
      after: updated,
    },
  });

  return NextResponse.json({ supplier: updated });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.supplier.delete({
    where: { id: params.id },
  });

  await writeAuditLog({
    entity: "supplier",
    entityId: params.id,
    action: "update",
    actorId: session.user.id,
    diff: { deleted: true },
  });

  return NextResponse.json({ ok: true });
}

