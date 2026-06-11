import Link from "next/link";
import { Plus } from "lucide-react";
import type { Prisma, ClaimStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { money, fmtDate } from "@/lib/format";
import { CLAIM_STATUS } from "@/lib/status";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { setClaimStatus } from "./actions";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 15;

const NEXT: Record<ClaimStatus, { status: ClaimStatus; label: string; variant?: "outline" | "secondary" }[]> = {
  SUBMITTED: [{ status: "REVIEWING", label: "Хянах" }, { status: "REJECTED", label: "Татгалзах", variant: "outline" }],
  REVIEWING: [{ status: "APPROVED", label: "Зөвшөөрөх" }, { status: "REJECTED", label: "Татгалзах", variant: "outline" }],
  APPROVED: [{ status: "PAID", label: "Олгосон", variant: "secondary" }],
  REJECTED: [], PAID: [],
};

export default async function ClaimsPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const sp = await searchParams;
  const s = await getSession();
  const page = Math.max(1, Number(sp.page ?? 1));
  const where: Prisma.ClaimWhereInput = {};
  if (sp.status && sp.status in CLAIM_STATUS) where.status = sp.status as ClaimStatus;
  if (s?.role === "AGENT") where.contract = { agentId: s.id };
  if (s?.role === "BRANCH_MANAGER" && s.branchId) where.contract = { branchId: s.branchId };

  const [claims, total] = await Promise.all([
    prisma.claim.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { contract: true, customer: true },
    }),
    prisma.claim.count({ where }),
  ]);

  return (
    <div>
      <PageHeader
        title="Нөхөн төлбөр"
        subtitle={`Нийт ${total} хүсэлт`}
        actions={<Link href="/claims/new"><Button><Plus className="h-4 w-4" /> Шинэ хүсэлт</Button></Link>}
      />
      <Card>
        <form method="GET" className="flex gap-2 border-b border-ink-100 p-3">
          <Select name="status" defaultValue={sp.status ?? ""} className="max-w-xs">
            <option value="">Бүх статус</option>
            {Object.entries(CLAIM_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
          <Button type="submit" variant="secondary">Шүүх</Button>
        </form>
        {claims.length === 0 ? (
          <EmptyState title="Нөхөн төлбөрийн хүсэлт алга" />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Огноо</TH><TH>Гэрээ</TH><TH>Харилцагч</TH><TH>Төрөл</TH><TH className="text-right">Дүн</TH><TH>Тайлбар</TH><TH>Статус</TH><TH>Үйлдэл</TH></TR></THead>
              <TBody>
                {claims.map((cl) => (
                  <TR key={cl.id}>
                    <TD>{fmtDate(cl.createdAt)}</TD>
                    <TD><Link href={`/contracts/${cl.contractId}`} className="text-brand-700 hover:underline">{cl.contract.contractNumber}</Link></TD>
                    <TD>{cl.customer.lastName} {cl.customer.firstName}</TD>
                    <TD>{cl.claimType}</TD>
                    <TD className="text-right font-medium tabular-nums">{money(Number(cl.amount))}</TD>
                    <TD className="max-w-[200px] truncate" title={cl.description ?? ""}>{cl.description ?? "—"}</TD>
                    <TD><StatusBadge map={CLAIM_STATUS} value={cl.status} /></TD>
                    <TD>
                      <div className="flex gap-1">
                        {NEXT[cl.status].map((n) => (
                          <form key={n.status} action={setClaimStatus}>
                            <input type="hidden" name="id" value={cl.id} />
                            <input type="hidden" name="status" value={n.status} />
                            <Button type="submit" size="sm" variant={n.variant}>{n.label}</Button>
                          </form>
                        ))}
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} makeHref={(p) => `/claims?status=${sp.status ?? ""}&page=${p}`} />
          </>
        )}
      </Card>
    </div>
  );
}
