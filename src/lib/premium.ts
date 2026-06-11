import { prisma } from "@/lib/db";

export type PremiumInput = {
  insuranceCompanyId: string;
  categoryId: string;
  subcategoryId?: string | null;
  productId: string;
  valuationAmount: number;
  durationYears: number;
  customRate?: number | null;
  /** optional vehicle params for VEHICLE_BASED products */
  engineCapacity?: number | null;
  hasTrailer?: boolean;
  driverExperienceYears?: number | null;
};

export type PremiumResult = {
  premiumAmount: number;
  platformFee: number;
  brokerCommission: number;
  agentCommission: number;
  totalPayment: number;
  breakdown: { label: string; value: number }[];
};

const round = (n: number) => Math.round(n);

/**
 * Reusable premium calculation engine.
 * Pricing types: FIXED, PERCENT_OF_VALUATION, DURATION_BASED, VEHICLE_BASED (mock rule).
 * Platform fee and commissions resolve product-level rules first, then global rules.
 */
export async function calculatePremium(input: PremiumInput): Promise<PremiumResult> {
  const product = await prisma.insuranceProduct.findUniqueOrThrow({
    where: { id: input.productId },
    include: { pricingRules: { where: { isActive: true } } },
  });

  const rate = input.customRate ?? Number(product.premiumRate);
  const duration = Math.max(1, input.durationYears || 1);
  let premium = 0;
  const breakdown: { label: string; value: number }[] = [];

  switch (product.pricingType) {
    case "FIXED":
      premium = Number(product.basePremium) * duration;
      breakdown.push({ label: "Суурь хураамж × хугацаа", value: premium });
      break;
    case "PERCENT_OF_VALUATION":
      premium = (input.valuationAmount * rate) / 100;
      breakdown.push({ label: `Үнэлгээний ${rate}%`, value: premium });
      premium *= duration;
      if (duration > 1) breakdown.push({ label: `Хугацаа ×${duration}`, value: premium });
      break;
    case "DURATION_BASED": {
      // pricing rules: { durationYears, multiplier }
      const ruleFor = product.pricingRules
        .map((r) => r.rule as { durationYears?: number; multiplier?: number })
        .find((r) => r.durationYears === duration);
      const mult = ruleFor?.multiplier ?? duration;
      premium = ((input.valuationAmount * rate) / 100) * mult;
      breakdown.push({ label: `Хугацааны итгэлцүүр ×${mult}`, value: premium });
      break;
    }
    case "VEHICLE_BASED": {
      // mock vehicle rule: base + engine band multiplier + trailer + low experience surcharge
      let p = Number(product.basePremium);
      breakdown.push({ label: "Суурь хураамж", value: p });
      const cc = input.engineCapacity ?? 0;
      const band = product.pricingRules
        .map((r) => r.rule as { engineFrom?: number; engineTo?: number; multiplier?: number })
        .find((r) => r.engineFrom !== undefined && cc >= (r.engineFrom ?? 0) && cc <= (r.engineTo ?? Infinity));
      const mult = band?.multiplier ?? (cc > 2500 ? 1.4 : cc > 1500 ? 1.2 : 1);
      p *= mult;
      breakdown.push({ label: `Мотор багтаамжийн итгэлцүүр ×${mult}`, value: p });
      if (input.hasTrailer) {
        p *= 1.1;
        breakdown.push({ label: "Чиргүүлтэй ×1.1", value: p });
      }
      if ((input.driverExperienceYears ?? 99) < 3) {
        p *= 1.15;
        breakdown.push({ label: "Жолооны туршлага < 3 жил ×1.15", value: p });
      }
      premium = p * duration;
      if (duration > 1) breakdown.push({ label: `Хугацаа ×${duration}`, value: premium });
      break;
    }
  }

  const min = Number(product.minPremium);
  const max = product.maxPremium ? Number(product.maxPremium) : null;
  if (min && premium < min) {
    premium = min;
    breakdown.push({ label: "Доод хураамж хэрэглэв", value: premium });
  }
  if (max && premium > max) {
    premium = max;
    breakdown.push({ label: "Дээд хураамж хэрэглэв", value: premium });
  }
  premium = round(premium);

  // Platform fee: product rule first, else global
  const feeRule =
    (await prisma.platformFeeRule.findFirst({ where: { productId: input.productId, isActive: true } })) ??
    (await prisma.platformFeeRule.findFirst({ where: { productId: null, isActive: true } }));
  const platformFee = round(
    !feeRule ? 0 : feeRule.feeType === "FIXED" ? Number(feeRule.value) : (premium * Number(feeRule.value)) / 100
  );

  // Commission: product rule first, else global
  const com =
    (await prisma.commissionRule.findFirst({ where: { productId: input.productId, isActive: true } })) ??
    (await prisma.commissionRule.findFirst({ where: { productId: null, isActive: true } }));
  const brokerCommission = round((premium * Number(com?.brokerPct ?? 10)) / 100);
  const agentCommission = round((premium * Number(com?.agentPct ?? 3)) / 100);

  return {
    premiumAmount: premium,
    platformFee,
    brokerCommission,
    agentCommission,
    totalPayment: premium + platformFee,
    breakdown,
  };
}
