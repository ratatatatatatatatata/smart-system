import { prisma } from "@/lib/db";

/** Generates the next contract number, e.g. SB-2026-000123, using the contract_numbering setting. */
export async function nextContractNumber(): Promise<string> {
  const key = "contract_numbering";
  const setting = await prisma.setting.findUnique({ where: { key } });
  const value = (setting?.value as { prefix?: string; seq?: number } | null) ?? {};
  const prefix = value.prefix ?? "SB";
  const seq = (value.seq ?? 0) + 1;
  await prisma.setting.upsert({
    where: { key },
    update: { value: { prefix, seq } },
    create: { key, value: { prefix, seq } },
  });
  return `${prefix}-${new Date().getFullYear()}-${String(seq).padStart(6, "0")}`;
}
