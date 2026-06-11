"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ClaimStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  contractId: z.string().min(1, "Гэрээ сонгоно уу"),
  claimType: z.string().min(1, "Төрөл оруулна уу"),
  amount: z.coerce.number().min(1, "Дүн оруулна уу"),
  description: z.string().optional(),
});

export async function createClaim(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const parsed = schema.safeParse({
    contractId: fd.get("contractId"), claimType: fd.get("claimType"),
    amount: fd.get("amount"), description: fd.get("description") || "",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const c = await prisma.contract.findUnique({ where: { id: parsed.data.contractId } });
  if (!c) return { error: "Гэрээ олдсонгүй" };
  const claim = await prisma.claim.create({
    data: { ...parsed.data, description: parsed.data.description || null, customerId: c.customerId },
  });
  await writeAudit({ userId: s.id, action: "claim.create", entityType: "Claim", entityId: claim.id, newValue: parsed.data });
  revalidatePath("/claims");
  redirect("/claims");
}

const TRANSITIONS: Record<ClaimStatus, ClaimStatus[]> = {
  SUBMITTED: ["REVIEWING", "REJECTED"],
  REVIEWING: ["APPROVED", "REJECTED"],
  APPROVED: ["PAID"],
  REJECTED: [],
  PAID: [],
};

export async function setClaimStatus(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as ClaimStatus;
  const claim = await prisma.claim.findUnique({ where: { id } });
  if (!claim || !TRANSITIONS[claim.status].includes(status)) return;
  await prisma.claim.update({ where: { id }, data: { status } });
  await writeAudit({ userId: s.id, action: "claim.status", entityType: "Claim", entityId: id, oldValue: { status: claim.status }, newValue: { status } });
  revalidatePath("/claims");
}
