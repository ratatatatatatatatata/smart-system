import { Banknote, FileText, Target, Building2, AlertCircle, Undo2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { money, num, fmtDate } from "@/lib/format";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/page-header";
import { CONTRACT_STATUS } from "@/lib/status";
import { DashboardCharts } from "./charts";
import { DateFilter } from "./date-filter";

export const dynamic = "force-dynamic";

const SOLD: ("PAID" | "ACTIVE" | "EXPIRED")[] = ["PAID", "ACTIVE", "EXPIRED"];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const session = await requireSession();
  const sp = await searchParams;
  const now = new Date();
  const from = sp.from ? new Date(sp.from) : new Date(now.getFullYear(), now.getMonth() - 2, 1);
  const to = sp.to ? new Date(sp.to + "T23:59:59") : now;
  const range = { gte: from, lte: to };

  // Scope: insurer viewer only sees own company, agents see own contracts, managers see branch
  const scope: Record<string, unknown> = {};
  if (session.role === "INSURER_VIEWER" && session.insurerId) scope.companyId = session.insurerId;
  if (session.role === "AGENT") scope.agentId = session.id;
  if (session.role === "BRANCH_MANAGER" && session.branchId) scope.branchId = session.branchId;

  const [salesAgg, contractCount, branches, activeCompanies, unpaidAgg, refundCount, contracts] =
    await Promise.all([
      prisma.contract.aggregate({
        _sum: { totalPayment: true },
        where: { ...scope, status: { in: SOLD }, createdAt: range },
      }),
      prisma.contract.count({ where: { ...scope, createdAt: range } }),
      prisma.branch.findMany({ where: { isActive: true } }),
      prisma.insuranceCompany.count({ where: { isActive: true } }),
      prisma.contract.aggregate({
        _sum: { totalPayment: true },
        where: { ...scope, status: "PENDING_PAYMENT", createdAt: range },
      }),
      prisma.refund.count({ where: { status: "PENDING" } }),
      prisma.contract.findMany({
        where: { ...scope, createdAt: range },
        select: {
          totalPayment: true,
          status: true,
          createdAt: true,
          agent: { select: { name: true } },
          company: { select: { name: true } },
          category: { select: { name: true } },
          branch: { select: { name: true } },
        },
      }),
    ]);

  const targetTotal = branches.reduce((s, b) => s + Number(b.salesTarget), 0);

  // Aggregations for charts
  const byDay = new Map<string, number>();
  const agents = new Map<string, number>();
  const companies = new Map<string, number>();
  const categories = new Map<string, number>();
  const branchSales = new Map<string, number>();
  const statuses = new Map<string, number>();
  for (const c of contracts) {
    const amt = Number(c.totalPayment);
    const sold = (SOLD as string[]).includes(c.status);
    const d = fmtDate(c.createdAt);
    if (sold) {
      byDay.set(d, (byDay.get(d) ?? 0) + amt);
      agents.set(c.agent.name, (agents.get(c.agent.name) ?? 0) + amt);
      companies.set(c.company.name, (companies.get(c.company.name) ?? 0) + amt);
      categories.set(c.category.name, (categories.get(c.category.name) ?? 0) + amt);
      branchSales.set(c.branch.name, (branchSales.get(c.branch.name) ?? 0) + amt);
    }
    statuses.set(c.status, (statuses.get(c.status) ?? 0) + 1);
  }

  const trend = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([date, amount]) => ({ date: date.slice(5), amount }));
  const topAgents = [...agents.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([name, amount]) => ({ name, amount }));
  const byCompany = [...companies.entries()].map(([name, amount]) => ({ name, amount }));
  const byCategory = [...categories.entries()].map(([name, amount]) => ({ name, amount }));
  const byBranch = branches.map((b) => ({ name: b.name, amount: branchSales.get(b.name) ?? 0, target: Number(b.salesTarget) }));
  const byStatus = [...statuses.entries()].map(([s, count]) => ({ name: CONTRACT_STATUS[s as keyof typeof CONTRACT_STATUS]?.label ?? s, count }));

  return (
    <div>
      <PageHeader
        title="Хянах самбар"
        subtitle={`${fmtDate(from)} — ${fmtDate(to)} хоорондох үзүүлэлт`}
        actions={<DateFilter from={fmtDate(from)} to={fmtDate(to)} />}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Нийт борлуулалт" value={money(Number(salesAgg._sum.totalPayment ?? 0))} icon={Banknote} />
        <KpiCard label="Гэрээний тоо" value={num(contractCount)} icon={FileText} accent="border-l-ink-700" />
        <KpiCard label="Салбарын төлөвлөгөө" value={money(targetTotal)} sub="сарын нийлбэр" icon={Target} accent="border-l-amber2" />
        <KpiCard label="Идэвхтэй даатгалын компани" value={num(activeCompanies)} icon={Building2} accent="border-l-sky-500" />
        <KpiCard label="Төлөгдөөгүй дүн" value={money(Number(unpaidAgg._sum.totalPayment ?? 0))} icon={AlertCircle} accent="border-l-red-500" />
        <KpiCard label="Буцаалтын хүсэлт" value={num(refundCount)} sub="хүлээгдэж буй" icon={Undo2} accent="border-l-violet-500" />
      </div>

      <div className="mt-5">
        <DashboardCharts
          trend={trend}
          topAgents={topAgents}
          byCompany={byCompany}
          byCategory={byCategory}
          byBranch={byBranch}
          byStatus={byStatus}
        />
      </div>
    </div>
  );
}
