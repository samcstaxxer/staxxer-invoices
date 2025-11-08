import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { PARSER_PROVIDERS } from "@/lib/parsers/index";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";

const settingsSchema = z.object({
  provider: z.enum(PARSER_PROVIDERS),
  data: z.record(z.unknown()).optional(),
});

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await prisma.setting.findUnique({
    where: { id: "singleton" },
  });

  return NextResponse.json({
    settings: settings ?? { provider: "mock", data: null },
  });
}

export async function PATCH(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = settingsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: 422 });
  }

  const updated = await prisma.setting.upsert({
    where: { id: "singleton" },
    update: {
      provider: parsed.data.provider,
      data: parsed.data.data ?? null,
    },
    create: {
      id: "singleton",
      provider: parsed.data.provider,
      data: parsed.data.data ?? null,
    },
  });

  await writeAuditLog({
    entity: "setting",
    entityId: updated.id,
    action: "update",
    actorId: session.user.id,
    diff: updated,
  });

  return NextResponse.json({ settings: updated });
}

