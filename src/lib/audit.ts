import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function writeAudit(opts: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: opts.userId ?? null,
        action: opts.action,
        entityType: opts.entityType,
        entityId: opts.entityId ?? null,
        oldValue: (opts.oldValue ?? undefined) as Prisma.InputJsonValue | undefined,
        newValue: (opts.newValue ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });
  } catch (e) {
    console.error("audit log failed", e);
  }
}
