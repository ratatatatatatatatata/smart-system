import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { CONTRACT_STATUS } from "@/lib/status";
import { buildContractWhere, type ContractSP } from "@/app/(app)/contracts/query";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sp = Object.fromEntries(req.nextUrl.searchParams.entries()) as ContractSP;
  const where = buildContractWhere(sp, s);
  const contracts = await prisma.contract.findMany({
    where, orderBy: { createdAt: "desc" }, take: 5000,
    include: { company: true, branch: true, agent: true, customer: true, vehicle: true, category: true },
  });
  const header = ["Гэрээний дугаар", "Даатгалын гэрээний дугаар", "Ангилал", "Регистр", "Харилцагч", "Улсын дугаар", "Статус", "Компани", "Салбар", "Агент", "Хураамж", "Платформ шимтгэл", "Нийт төлбөр", "Огноо"];
  const rows = contracts.map((c) => [
    c.contractNumber, c.policyNumber ?? "", c.category.name, c.customer.registerNumber,
    `${c.customer.lastName} ${c.customer.firstName}`, c.vehicle?.plateNumber ?? "",
    CONTRACT_STATUS[c.status].label, c.company.name, c.branch.name, c.agent.name,
    Number(c.premiumAmount), Number(c.platformFee), Number(c.totalPayment), fmtDate(c.createdAt),
  ]);
  const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="contracts-${Date.now()}.csv"`,
    },
  });
}
