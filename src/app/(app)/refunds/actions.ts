"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";

export async function approveRefund(fd: FormData) {
  const s = await requireSession();
  if (!can(s.role, "refund.approve")) return;
  const id = String(fd.get("id"));
  const r = await prisma.refund.findUnique({ where: { id } });
  if (!r || r.status !== "PENDING") return;
  await prisma.refund.update({ where: { id }, data: { status: "APPROVED", approvedById: s.id, approvedAt: new Date() } });
  await writeAudit({ userId: s.id, action: "refund.approve", entityType: "Refund", entityId: id, oldValue: { status: "PENDING" }, newValue: { status: "APPROVED" } });
  revalidatePath("/refunds");
  revalidatePath(`/contracts/${r.contractId}`);
}

export async function rejectRefund(fd: FormData) {
  const s = await requireSession();
  if (!can(s.role, "refund.approve")) return;
  const id = String(fd.get("id"));
  const note = String(fd.get("note") ?? "");
  const r = await prisma.refund.findUnique({ where: { id } });
  if (!r || r.status !== "PENDING") return;
  await prisma.refund.update({ where: { id }, data: { status: "REJECTED", approvedById: s.id, approvedAt: new Date(), rejectNote: note || null } });
  await writeAudit({ userId: s.id, action: "refund.reject", entityType: "Refund", entityId: id, newValue: { status: "REJECTED", note } });
  revalidatePath("/refunds");
  revalidatePath(`/contracts/${r.contractId}`);
}

/** Mark approved refund as paid out; sets contract to REFUNDED. */
export async function payRefund(fd: FormData) {
  const s = await requireSession();
  if (!can(s.role, "refund.approve")) return;
  const id = String(fd.get("id"));
  const r = await prisma.refund.findUnique({ where: { id } });
  if (!r || r.status !== "APPROVED") return;
  await prisma.refund.update({ where: { id }, data: { status: "PAID" } });
  await prisma.contract.update({ where: { id: r.contractId }, data: { status: "REFUNDED" } });
  await writeAudit({ userId: s.id, action: "refund.paid", entityType: "Refund", entityId: id, newValue: { status: "PAID" } });
  revalidatePath("/refunds");
  revalidatePath(`/contracts/${r.contractId}`);
  revalidatePath("/contracts");
}
