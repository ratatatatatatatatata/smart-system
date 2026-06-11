import Link from "next/link";
import { Plus, Eye, FileDown, Download } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { money, fmtDate } from "@/lib/format";
import { CONTRACT_STATUS } from "@/lib/status";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { IconLink } from "@/components/tooltip-icon-link";
import { Pagination } from "@/components/pagination";
import { ContractFilters } from "./filters";
import { buildContractWhere, type ContractSP } from "./query";
import { RowActions } from "./row-actions";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 15;

export default async function ContractsPage({ searchParams }: { searchParams: Promise<ContractSP> }) {
  const sp = await searchParams;
  const s = await getSession();
  const page = Math.max(1, Number(sp.page ?? 1));
  const where = buildContractWhere(sp, s);

  const [contracts, total, companies, branches, agents, categories] = await Promise.all([
    prisma.contract.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { company: true, branch: true, agent: true, customer: true, vehicle: true, category: true },
    }),
    prisma.contract.count({ where }),
    prisma.insuranceCompany.findMany({ orderBy: { name: "asc" } }),
    prisma.branch.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ where: { role: { in: ["AGENT", "BRANCH_MANAGER", "BROKER_ADMIN"] } }, orderBy: { name: "asc" } }),
    prisma.insuranceCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  const exportQs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][]).toString();
  const canDelete = !!s && can(s.role, "contract.delete");
  const canCancel = !!s && can(s.role, "contract.cancel");

  return (
    <div>
      <PageHeader
        title="Гэрээний жагсаалт"
        subtitle={`Нийт ${total} гэрээ`}
        actions={
          <div className="flex gap-2">
            <a href={`/api/contracts/export?${exportQs}`}><Button variant="outline"><Download className="h-4 w-4" /> CSV татах</Button></a>
            <Link href="/contracts/new"><Button><Plus className="h-4 w-4" /> Шинэ гэрээ</Button></Link>
          </div>
        }
      />
      <Card>
        <ContractFilters
          sp={sp}
          companies={companies.map((c) => ({ id: c.id, name: c.name }))}
          branches={branches.map((b) => ({ id: b.id, name: b.name }))}
          agents={agents.map((a) => ({ id: a.id, name: a.name }))}
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          statuses={Object.entries(CONTRACT_STATUS).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        {contracts.length === 0 ? (
          <EmptyState title="Гэрээ олдсонгүй" hint="Шүүлтүүрээ өөрчлөх эсвэл шинэ гэрээ үүсгэнэ үү." />
        ) : (
          <>
            <Table>
              <THead>
                <TR>
                  <TH>Үйлдэл</TH><TH>Ангилал</TH><TH>Гэрээний дугаар</TH><TH>Даатгалын гэрээний дугаар</TH>
                  <TH>Регистр</TH><TH>Улсын дугаар</TH><TH>Статус</TH><TH>Компани</TH>
                  <TH>Салбар</TH><TH>Агент</TH><TH className="text-right">Нийт төлбөр</TH><TH>Огноо</TH>
                </TR>
              </THead>
              <TBody>
                {contracts.map((c) => (
                  <TR key={c.id}>
                    <TD>
                      <div className="flex items-center gap-0.5">
                        <IconLink href={`/contracts/${c.id}`} label="Дэлгэрэнгүй"><Eye className="h-4 w-4" /></IconLink>
                        <IconLink href={`/api/contracts/${c.id}/pdf`} label="PDF (mock)" newTab><FileDown className="h-4 w-4" /></IconLink>
                        <RowActions id={c.id} status={c.status} canDelete={canDelete} canCancel={canCancel} />
                      </div>
                    </TD>
                    <TD>{c.category.name}</TD>
                    <TD><Link href={`/contracts/${c.id}`} className="font-medium text-brand-700 hover:underline">{c.contractNumber}</Link></TD>
                    <TD>{c.policyNumber ?? "—"}</TD>
                    <TD><code className="text-xs">{c.customer.registerNumber}</code></TD>
                    <TD>{c.vehicle ? <code className="text-xs">{c.vehicle.plateNumber}</code> : "—"}</TD>
                    <TD><StatusBadge map={CONTRACT_STATUS} value={c.status} /></TD>
                    <TD>{c.company.name}</TD>
                    <TD>{c.branch.name}</TD>
                    <TD>{c.agent.name}</TD>
                    <TD className="text-right font-medium tabular-nums">{money(Number(c.totalPayment))}</TD>
                    <TD>{fmtDate(c.createdAt)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} makeHref={(p) => `/contracts?${new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v)) as Record<string, string>, page: String(p) }).toString()}`} />
          </>
        )}
      </Card>
    </div>
  );
}
