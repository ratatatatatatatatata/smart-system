"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";
import { calculatePremium, type PremiumInput, type PremiumResult } from "@/lib/premium";
import { nextContractNumber } from "@/lib/contract-number";
import { createQpayInvoice } from "@/lib/mock/qpay";
import { issuePolicy } from "@/lib/mock/insurer";

export async function quoteAction(input: PremiumInput): Promise<PremiumResult | { error: string }> {
  await requireSession();
  try {
    return await calculatePremium(input);
  } catch {
    return { error: "Тооцоолол хийхэд алдаа гарлаа. Бүтээгдэхүүний тохиргоог шалгана уу." };
  }
}

export type CreateContractInput = {
  companyId: string; categoryId: string; subcategoryId?: string | null; productId: string;
  branchId: string; customerId: string; vehicleId?: string | null;
  valuationAmount: number; durationYears: number; customRate?: number | null;
  notes?: string | null;
  payNow: boolean;
  meta?: Record<string, unknown> | null;
};

export async function createContract(input: CreateContractInput) {
  const s = await requireSession();
  const calc = await calculatePremium({
    insuranceCompanyId: input.companyId, categoryId: input.categoryId,
    subcategoryId: input.subcategoryId, productId: input.productId,
    valuationAmount: input.valuationAmount, durationYears: input.durationYears,
    customRate: input.customRate,
    engineCapacity: (input.meta?.engineCapacity as number) ?? null,
    hasTrailer: !!input.meta?.hasTrailer,
    driverExperienceYears: (input.meta?.driverExperienceYears as number) ?? null,
  });
  const contractNumber = await nextContractNumber();
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setFullYear(endDate.getFullYear() + input.durationYears);

  const contract = await prisma.contract.create({
    data: {
      contractNumber,
      status: input.payNow ? "PENDING_PAYMENT" : "DRAFT",
      companyId: input.companyId, categoryId: input.categoryId,
      subcategoryId: input.subcategoryId || null, productId: input.productId,
      branchId: input.branchId, agentId: s.id, customerId: input.customerId,
      vehicleId: input.vehicleId || null,
      valuationAmount: input.valuationAmount, durationYears: input.durationYears,
      customRate: input.customRate ?? null,
      premiumAmount: calc.premiumAmount, platformFee: calc.platformFee,
      brokerCommission: calc.brokerCommission, totalPayment: calc.totalPayment,
      startDate, endDate, notes: input.notes || null,
      meta: (input.meta as object | undefined) ?? undefined,
    },
  });
  await writeAudit({ userId: s.id, action: "contract.create", entityType: "Contract", entityId: contract.id, newValue: { contractNumber, status: contract.status, totalPayment: calc.totalPayment } });

  if (input.payNow) {
    const inv = await createQpayInvoice({ amount: calc.totalPayment, description: `Гэрээ ${contractNumber}` });
    await prisma.payment.create({
      data: {
        contractId: contract.id, invoiceNumber: inv.invoiceNumber, amount: calc.totalPayment,
        status: "PENDING", method: "QPAY", qrText: inv.qrText,
      },
    });
    await writeAudit({ userId: s.id, action: "payment.invoice", entityType: "Payment", entityId: inv.invoiceNumber, newValue: { contractId: contract.id, amount: calc.totalPayment } });
  }
  return { id: contract.id };
}

export async function cancelContract(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const old = await prisma.contract.findUnique({ where: { id } });
  if (!old || ["CANCELLED", "REFUNDED"].includes(old.status)) return;
  await prisma.contract.update({ where: { id }, data: { status: "CANCELLED" } });
  await writeAudit({ userId: s.id, action: "contract.cancel", entityType: "Contract", entityId: id, oldValue: { status: old.status }, newValue: { status: "CANCELLED" } });
  revalidatePath(`/contracts/${id}`);
  revalidatePath("/contracts");
}

export async function deleteContract(fd: FormData) {
  const s = await requireSession();
  if (!can(s.role, "contract.delete")) return;
  const id = String(fd.get("id"));
  await prisma.payment.deleteMany({ where: { contractId: id } });
  await prisma.refund.deleteMany({ where: { contractId: id } });
  await prisma.claim.deleteMany({ where: { contractId: id } });
  await prisma.attachment.deleteMany({ where: { contractId: id } });
  await prisma.contract.delete({ where: { id } });
  await writeAudit({ userId: s.id, action: "contract.delete", entityType: "Contract", entityId: id });
  revalidatePath("/contracts");
  redirect("/contracts");
}

/** Create a QPay (mock) invoice for an existing draft contract. */
export async function createInvoice(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const c = await prisma.contract.findUnique({ where: { id } });
  if (!c) return;
  const existing = await prisma.payment.findFirst({ where: { contractId: id, status: { in: ["UNPAID", "PENDING"] } } });
  if (!existing) {
    const inv = await createQpayInvoice({ amount: Number(c.totalPayment), description: `Гэрээ ${c.contractNumber}` });
    await prisma.payment.create({
      data: { contractId: id, invoiceNumber: inv.invoiceNumber, amount: c.totalPayment, status: "PENDING", method: "QPAY", qrText: inv.qrText },
    });
    await writeAudit({ userId: s.id, action: "payment.invoice", entityType: "Payment", entityId: inv.invoiceNumber, newValue: { contractId: id } });
  }
  if (c.status === "DRAFT") {
    await prisma.contract.update({ where: { id }, data: { status: "PENDING_PAYMENT" } });
  }
  revalidatePath(`/contracts/${id}`);
}

/** Demo button: mark payment paid → contract ACTIVE + mock insurer policy number. */
export async function markPaymentPaid(fd: FormData) {
  const s = await requireSession();
  const paymentId = String(fd.get("paymentId"));
  const p = await prisma.payment.findUnique({ where: { id: paymentId }, include: { contract: true } });
  if (!p || p.status === "PAID") return;
  await prisma.payment.update({ where: { id: paymentId }, data: { status: "PAID", paidAt: new Date() } });
  const { policyNumber } = await issuePolicy({ companyId: p.contract.companyId, contractNumber: p.contract.contractNumber });
  await prisma.contract.update({ where: { id: p.contractId }, data: { status: "ACTIVE", policyNumber, paidAt: new Date() } });
  await writeAudit({ userId: s.id, action: "payment.paid", entityType: "Payment", entityId: paymentId, oldValue: { status: p.status }, newValue: { status: "PAID", policyNumber } });
  revalidatePath(`/contracts/${p.contractId}`);
  revalidatePath("/contracts");
  revalidatePath("/payments");
}

export async function requestRefund(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const contractId = String(fd.get("contractId"));
  const reason = String(fd.get("reason") ?? "").trim();
  const amount = Number(fd.get("amount") ?? 0);
  if (!reason) return { error: "Шалтгаан бичнэ үү" };
  if (!amount || amount <= 0) return { error: "Буцаалтын дүн оруулна уу" };
  const c = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!c) return { error: "Гэрээ олдсонгүй" };
  if (amount > Number(c.totalPayment)) return { error: "Дүн нийт төлбөрөөс их байна" };
  const r = await prisma.refund.create({
    data: { contractId, reason, amount, status: "PENDING", requestedById: s.id },
  });
  await writeAudit({ userId: s.id, action: "refund.request", entityType: "Refund", entityId: r.id, newValue: { contractId, amount, reason } });
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/refunds");
  return {};
}

/** Mock attachment: stores metadata only (no real file storage in MVP). */
export async function addAttachment(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const contractId = String(fd.get("contractId"));
  const fileName = String(fd.get("fileName") ?? "").trim();
  if (!fileName) return { error: "Файлын нэр оруулна уу" };
  const a = await prisma.attachment.create({
    data: { contractId, fileName, mimeType: "application/octet-stream", url: `/mock-storage/${Date.now()}-${fileName}` },
  });
  await writeAudit({ userId: s.id, action: "attachment.add", entityType: "Attachment", entityId: a.id, newValue: { contractId, fileName } });
  revalidatePath(`/contracts/${contractId}`);
  return {};
}

export async function deleteAttachment(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const a = await prisma.attachment.delete({ where: { id } });
  await writeAudit({ userId: s.id, action: "attachment.delete", entityType: "Attachment", entityId: id });
  if (a.contractId) revalidatePath(`/contracts/${a.contractId}`);
}
