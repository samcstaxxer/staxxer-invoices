import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/db";

export type AuditAction = "create" | "update" | "export" | "parse" | "error";

export async function writeAuditLog(params: {
  entity: "invoice" | "supplier" | "setting";
  entityId: string;
  action: AuditAction;
  actorId?: string;
  diff?: Prisma.JsonValue;
}) {
  const { entity, entityId, action, actorId, diff } = params;

  await prisma.auditLog.create({
    data: {
      entity,
      entityId,
      action,
      actorId,
      diff,
    },
  });
}

export async function getAuditTrail(entity: "invoice" | "supplier" | "setting", entityId: string) {
  return prisma.auditLog.findMany({
    where: { entity, entityId },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

