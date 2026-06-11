"use server";

import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { calculatePremium } from "@/lib/premium";
import { nextContractNumber } from "@/lib/contract-number";

export type ImportRow = {
  register: string; lastName: string; firstName: string; phone?: string;
  product: string; valuation: number; duration: number; plate?: string; branch?: string;
};

export type ImportResult = { created: number; failed: { row: number; reason: string }[] };

export async function importContracts(rows: ImportRow[]): Promise<ImportResult> {
  const s = await requireSession();
  const products = await prisma.insuranceProduct.findMany({ where: { isActive: true } });
  const branches = await prisma.branch.findMany();
  const failed: { row: number; reason: string }[] = [];
  let created = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    try {
      const product = products.find((p) => p.name.toLowerCase() === r.product.trim().toLowerCase());
      if (!product) { failed.push({ row: i + 1, reason: `Бүтээгдэхүүн олдсонгүй: ${r.product}` }); continue; }
      const branch = r.branch
        ? branches.find((b) => b.name.toLowerCase() === r.branch!.trim().toLowerCase())
        : branches.find((b) => b.id === s.branchId) ?? branches[0];
      if (!branch) { failed.push({ row: i + 1, reason: "Салбар олдсонгүй" }); continue; }
      if (!r.register || !r.lastName || !r.firstName) { failed.push({ row: i + 1, reason: "Регистр/нэр дутуу" }); continue; }
      const duration = [1, 2, 3].includes(r.duration) ? r.duration : 1;

      const customer = await prisma.customer.upsert({
        where: { registerNumber: r.register.toUpperCase() },
        update: {},
        create: { registerNumber: r.register.toUpperCase(), lastName: r.lastName, firstName: r.firstName, phone: r.phone || null, type: "INDIVIDUAL" },
      });
      let vehicleId: string | null = null;
      if (r.plate) {
        const v = await prisma.vehicle.upsert({
          where: { plateNumber: r.plate.toUpperCase() },
          update: { customerId: customer.id },
          create: { plateNumber: r.plate.toUpperCase(), brand: "Тодорхойгүй", model: "-", year: 2015, customerId: customer.id },
        });
        vehicleId = v.id;
      }
      const calc = await calculatePremium({
        insuranceCompanyId: product.companyId, categoryId: product.categoryId,
        subcategoryId: product.subcategoryId, productId: product.id,
        valuationAmount: r.valuation || 0, durationYears: duration,
      });
      const contractNumber = await nextContractNumber();
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + duration);
      await prisma.contract.create({
        data: {
          contractNumber, status: "DRAFT",
          companyId: product.companyId, categoryId: product.categoryId, subcategoryId: product.subcategoryId,
          productId: product.id, branchId: branch.id, agentId: s.id, customerId: customer.id, vehicleId,
          valuationAmount: r.valuation || 0, durationYears: duration,
          premiumAmount: calc.premiumAmount, platformFee: calc.platformFee,
          brokerCommission: calc.brokerCommission, totalPayment: calc.totalPayment,
          startDate, endDate, notes: "CSV импорт",
        },
      });
      created++;
    } catch {
      failed.push({ row: i + 1, reason: "Алдаа гарлаа" });
    }
  }
  await writeAudit({ userId: s.id, action: "contract.import", entityType: "Contract", newValue: { created, failed: failed.length } });
  return { created, failed };
}
