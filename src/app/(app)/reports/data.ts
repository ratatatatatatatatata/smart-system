import { prisma } from "@/lib/db";
import { money, fmtDate } from "@/lib/format";
import { CONTRACT_STATUS } from "@/lib/status";

export type ReportSP = { type?: string; from?: string; to?: string; company?: string; branch?: string; agent?: string };

export const REPORT_TYPES = [
  { key: "sales", name: "Борлуулалтын тайлан (сараар)" },
  { key: "financial", name: "Санхүүгийн нэгдсэн тайлан" },
  { key: "company", name: "Даатгалын компаниар" },
  { key: "branch", name: "Салбараар (зорилттой харьцуулсан)" },
  { key: "agent", name: "Агентын гүйцэтгэл" },
  { key: "fee", name: "Платформын шимтгэлийн тайлан" },
  { key: "commission", name: "Шимтгэлийн (комисс) тайлан" },
] as const;

const SOLD: ("PAID" | "ACTIVE" | "EXPIRED" | "REFUNDED")[] = ["PAID", "ACTIVE", "EXPIRED", "REFUNDED"];

export async function buildReport(sp: ReportSP): Promise<{ title: string; headers: string[]; rows: (string | number)[][] }> {
  const type = sp.type ?? "sales";
  const where: Record<string, unknown> = {};
  if (sp.from || sp.to) {
    const createdAt: Record<string, Date> = {};
    if (sp.from) createdAt.gte = new Date(sp.from);
    if (sp.to) { const t = new Date(sp.to); t.setHours(23, 59, 59); createdAt.lte = t; }
    where.createdAt = createdAt;
  }
  if (sp.company) where.companyId = sp.company;
  if (sp.branch) where.branchId = sp.branch;
  if (sp.agent) where.agentId = sp.agent;

  const contracts = await prisma.contract.findMany({
    where, take: 10000,
    include: { company: true, branch: true, agent: true },
  });
  const title = REPORT_TYPES.find((t) => t.key === type)?.name ?? "Тайлан";

  const n = (x: unknown) => Number(x);
  const sum = (arr: typeof contracts, f: (c: (typeof contracts)[number]) => number) => arr.reduce((a, c) => a + f(c), 0);

  if (type === "sales") {
    const byMonth = new Map<string, typeof contracts>();
    for (const c of contracts) {
      const k = `${c.createdAt.getFullYear()}-${String(c.createdAt.getMonth() + 1).padStart(2, "0")}`;
      byMonth.set(k, [...(byMonth.get(k) ?? []), c]);
    }
    return {
      title,
      headers: ["Сар", "Гэрээний тоо", "Идэвхтэй/Төлөгдсөн", "Хураамж", "Нийт төлбөр"],
      rows: [...byMonth.entries()].sort().map(([k, arr]) => [
        k, arr.length, arr.filter((c) => SOLD.includes(c.status as never)).length,
        money(sum(arr, (c) => n(c.premiumAmount))), money(sum(arr, (c) => n(c.totalPayment))),
      ]),
    };
  }
  if (type === "financial") {
    const sold = contracts.filter((c) => SOLD.includes(c.status as never));
    const refunds = await prisma.refund.aggregate({ where: { status: { in: ["APPROVED", "PAID"] } }, _sum: { amount: true } });
    return {
      title,
      headers: ["Үзүүлэлт", "Дүн"],
      rows: [
        ["Нийт гэрээ", contracts.length],
        ["Борлогдсон гэрээ", sold.length],
        ["Даатгалын хураамж", money(sum(sold, (c) => n(c.premiumAmount)))],
        ["Платформын шимтгэл", money(sum(sold, (c) => n(c.platformFee)))],
        ["Брокерын шимтгэл", money(sum(sold, (c) => n(c.brokerCommission)))],
        ["Нийт орлого (төлбөр)", money(sum(sold, (c) => n(c.totalPayment)))],
        ["Зөвшөөрөгдсөн буцаалт", money(n(refunds._sum.amount ?? 0))],
      ],
    };
  }
  if (type === "company" || type === "agent" || type === "fee" || type === "commission") {
    const keyFn = type === "agent" ? (c: (typeof contracts)[number]) => c.agent.name : (c: (typeof contracts)[number]) => c.company.name;
    const groups = new Map<string, typeof contracts>();
    for (const c of contracts) groups.set(keyFn(c), [...(groups.get(keyFn(c)) ?? []), c]);
    const label = type === "agent" ? "Агент" : "Компани";
    if (type === "fee") {
      return {
        title, headers: [label, "Гэрээ", "Хураамж", "Платформын шимтгэл"],
        rows: [...groups.entries()].map(([k, arr]) => {
          const sold = arr.filter((c) => SOLD.includes(c.status as never));
          return [k, sold.length, money(sum(sold, (c) => n(c.premiumAmount))), money(sum(sold, (c) => n(c.platformFee)))];
        }),
      };
    }
    if (type === "commission") {
      return {
        title, headers: [label, "Гэрээ", "Хураамж", "Брокерын шимтгэл"],
        rows: [...groups.entries()].map(([k, arr]) => {
          const sold = arr.filter((c) => SOLD.includes(c.status as never));
          return [k, sold.length, money(sum(sold, (c) => n(c.premiumAmount))), money(sum(sold, (c) => n(c.brokerCommission)))];
        }),
      };
    }
    return {
      title, headers: [label, "Гэрээний тоо", "Борлогдсон", "Хураамж", "Нийт төлбөр"],
      rows: [...groups.entries()].map(([k, arr]) => {
        const sold = arr.filter((c) => SOLD.includes(c.status as never));
        return [k, arr.length, sold.length, money(sum(sold, (c) => n(c.premiumAmount))), money(sum(sold, (c) => n(c.totalPayment)))];
      }),
    };
  }
  if (type === "branch") {
    const branches = await prisma.branch.findMany();
    return {
      title,
      headers: ["Салбар", "Гэрээ", "Борлуулалт", "Зорилт", "Биелэлт %"],
      rows: branches.map((b) => {
        const arr = contracts.filter((c) => c.branchId === b.id && SOLD.includes(c.status as never));
        const sales = sum(arr, (c) => n(c.totalPayment));
        const target = n(b.salesTarget);
        return [b.name, arr.length, money(sales), money(target), target ? `${Math.round((sales / target) * 100)}%` : "—"];
      }),
    };
  }
  // fallback: raw list
  return {
    title,
    headers: ["Гэрээ", "Статус", "Нийт", "Огноо"],
    rows: contracts.map((c) => [c.contractNumber, CONTRACT_STATUS[c.status].label, money(n(c.totalPayment)), fmtDate(c.createdAt)]),
  };
}
