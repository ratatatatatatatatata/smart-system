"use server";

import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { calculatePremium } from "@/lib/premium";
import { nextContractNumber } from "@/lib/contract-number";
import { createQpayInvoice } from "@/lib/mock/qpay";

export type AutoInput = {
  productId: string;
  branchId: string;
  // citizen
  registerNumber: string; lastName: string; firstName: string; phone?: string;
  // vehicle
  plateNumber: string; brand: string; model: string; year: number;
  engineCapacity: number; hasTrailer: boolean;
  // driver
  driverExperienceYears: number; hasCoDriver: boolean; coDriverName?: string;
  valuationAmount: number; durationYears: number;
  payNow: boolean;
};

export async function createAutoContract(input: AutoInput) {
  const s = await requireSession();
  const product = await prisma.insuranceProduct.findUniqueOrThrow({ where: { id: input.productId } });

  // upsert customer by register number
  const customer = await prisma.customer.upsert({
    where: { registerNumber: input.registerNumber.toUpperCase() },
    update: { phone: input.phone || undefined },
    create: {
      registerNumber: input.registerNumber.toUpperCase(),
      lastName: input.lastName, firstName: input.firstName,
      phone: input.phone || null, type: "INDIVIDUAL",
    },
  });
  // upsert vehicle by plate
  const vehicle = await prisma.vehicle.upsert({
    where: { plateNumber: input.plateNumber.toUpperCase() },
    update: { customerId: customer.id, engineCapacity: input.engineCapacity, hasTrailer: input.hasTrailer },
    create: {
      plateNumber: input.plateNumber.toUpperCase(), brand: input.brand, model: input.model,
      year: input.year, engineCapacity: input.engineCapacity, hasTrailer: input.hasTrailer,
      customerId: customer.id, ownerRegister: input.registerNumber.toUpperCase(),
    },
  });

  const calc = await calculatePremium({
    insuranceCompanyId: product.companyId, categoryId: product.categoryId,
    subcategoryId: product.subcategoryId, productId: product.id,
    valuationAmount: input.valuationAmount, durationYears: input.durationYears,
    engineCapacity: input.engineCapacity, hasTrailer: input.hasTrailer,
    driverExperienceYears: input.driverExperienceYears,
  });

  const contractNumber = await nextContractNumber();
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setFullYear(endDate.getFullYear() + input.durationYears);
  const branchId = input.branchId || s.branchId;
  if (!branchId) throw new Error("no branch");

  const contract = await prisma.contract.create({
    data: {
      contractNumber, status: input.payNow ? "PENDING_PAYMENT" : "DRAFT",
      companyId: product.companyId, categoryId: product.categoryId,
      subcategoryId: product.subcategoryId, productId: product.id,
      branchId, agentId: s.id, customerId: customer.id, vehicleId: vehicle.id,
      valuationAmount: input.valuationAmount, durationYears: input.durationYears,
      premiumAmount: calc.premiumAmount, platformFee: calc.platformFee,
      brokerCommission: calc.brokerCommission, totalPayment: calc.totalPayment,
      startDate, endDate,
      meta: {
        engineCapacity: input.engineCapacity, hasTrailer: input.hasTrailer,
        driverExperienceYears: input.driverExperienceYears,
        hasCoDriver: input.hasCoDriver, coDriverName: input.coDriverName ?? null,
      },
    },
  });
  await writeAudit({ userId: s.id, action: "contract.create.auto", entityType: "Contract", entityId: contract.id, newValue: { contractNumber, totalPayment: calc.totalPayment } });

  if (input.payNow) {
    const inv = await createQpayInvoice({ amount: calc.totalPayment, description: `Авто даатгал ${contractNumber}` });
    await prisma.payment.create({
      data: { contractId: contract.id, invoiceNumber: inv.invoiceNumber, amount: calc.totalPayment, status: "PENDING", method: "QPAY", qrText: inv.qrText },
    });
  }
  return { id: contract.id };
}
