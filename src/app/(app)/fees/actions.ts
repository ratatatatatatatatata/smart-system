"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";

export async function saveFeeRule(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  if (!can(s.role, "refund.approve")) return { error: "Эрх хүрэлцэхгүй" };
  const name = String(fd.get("name") ?? "").trim();
  const feeType = String(fd.get("feeType")) === "FIXED" ? "FIXED" as const : "PERCENT" as const;
  const value = Number(fd.get("value") ?? 0);
  const productId = String(fd.get("productId") ?? "") || null;
  if (!name || value < 0) return { error: "Нэр болон утгыг зөв оруулна уу" };
  const r = await prisma.platformFeeRule.create({ data: { name, feeType, value, productId } });
  await writeAudit({ userId: s.id, action: "feeRule.create", entityType: "PlatformFeeRule", entityId: r.id, newValue: { name, feeType, value, productId } });
  revalidatePath("/fees");
  return {};
}

export async function toggleFeeRule(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const r = await prisma.platformFeeRule.findUnique({ where: { id } });
  if (!r) return;
  await prisma.platformFeeRule.update({ where: { id }, data: { isActive: !r.isActive } });
  await writeAudit({ userId: s.id, action: "feeRule.toggle", entityType: "PlatformFeeRule", entityId: id, newValue: { isActive: !r.isActive } });
  revalidatePath("/fees");
}

export async function saveCommissionRule(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  if (!can(s.role, "refund.approve")) return { error: "Эрх хүрэлцэхгүй" };
  const name = String(fd.get("name") ?? "").trim();
  const brokerPct = Number(fd.get("brokerPct") ?? 0);
  const agentPct = Number(fd.get("agentPct") ?? 0);
  const insurerPct = Number(fd.get("insurerPct") ?? 0);
  const productId = String(fd.get("productId") ?? "") || null;
  if (!name) return { error: "Нэр оруулна уу" };
  const r = await prisma.commissionRule.create({ data: { name, brokerPct, agentPct, insurerPct, productId } });
  await writeAudit({ userId: s.id, action: "commissionRule.create", entityType: "CommissionRule", entityId: r.id, newValue: { name, brokerPct, agentPct, insurerPct, productId } });
  revalidatePath("/fees");
  return {};
}

export async function toggleCommissionRule(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const r = await prisma.commissionRule.findUnique({ where: { id } });
  if (!r) return;
  await prisma.commissionRule.update({ where: { id }, data: { isActive: !r.isActive } });
  await writeAudit({ userId: s.id, action: "commissionRule.toggle", entityType: "CommissionRule", entityId: id, newValue: { isActive: !r.isActive } });
  revalidatePath("/fees");
}
