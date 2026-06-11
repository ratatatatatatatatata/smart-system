import Link from "next/link";
import type { Prisma, RefundStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { money, fmtDate } from "@/lib/format";
import { REFUND_STATUS } from "@/lib/status";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { approveRefund, rejectRefund, payRefund } from "./actions";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 15;

export default async function RefundsPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const sp = await searchParams;
  const s = await getSession();
  const page = Math.max(1, Number(sp.page ?? 1));
  const where: Prisma.RefundWhereInput = {};
  if (sp.status && sp.status in REFUND_STATUS) where.status = sp.status as RefundStatus;
  if (s?.role === "AGENT") where.requestedById = s.id;
  if (s?.role === "BRANCH_MANAGER" && s.branchId) where.contract = { branchId: s.branchId };

  const [refunds, total] = await Promise.all([
    prisma.refund.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { contract: { include: { customer: true } }, requestedBy: true, approvedBy: true },
    }),
    prisma.refund.count({ where }),
  ]);
  const canApprove = !!s && can(s.role, "refund.approve");

  return (
    <div>
      <PageHeader title="Буцаалт" subtitle={`Нийт ${total} хүсэлт`} />
      <Card>
        <form method="GET" className="flex gap-2 border-b border-ink-100 p-3">
          <Select name="status" defaultValue={sp.status ?? ""} className="max-w-xs">
            <option value="">Бүх статус</option>
            {Object.entries(REFUND_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
          <Button type="submit" variant="secondary">Шүүх</Button>
        </form>
        {refunds.length === 0 ? (
          <EmptyState title="Буцаалтын хүсэлт алга" hint="Гэрээний дэлгэрэнгүй хуудаснаас буцаалтын хүсэлт үүсгэнэ." />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Огноо</TH><TH>Гэрээ</TH><TH>Харилцагч</TH><TH className="text-right">Дүн</TH><TH>Шалтгаан</TH><TH>Хүссэн</TH><TH>Шийдвэрлэсэн</TH><TH>Статус</TH>{canApprove && <TH>Үйлдэл</TH>}</TR></THead>
              <TBody>
                {refunds.map((r) => (
                  <TR key={r.id}>
                    <TD>{fmtDate(r.createdAt)}</TD>
                    <TD><Link href={`/contracts/${r.contractId}`} className="text-brand-700 hover:underline">{r.contract.contractNumber}</Link></TD>
                    <TD>{r.contract.customer.lastName} {r.contract.customer.firstName}</TD>
                    <TD className="text-right font-medium tabular-nums">{money(Number(r.amount))}</TD>
                    <TD className="max-w-[220px] truncate" title={r.reason}>{r.reason}</TD>
                    <TD>{r.requestedBy.name}</TD>
                    <TD>{r.approvedBy?.name ?? "—"}</TD>
                    <TD><StatusBadge map={REFUND_STATUS} value={r.status} /></TD>
                    {canApprove && (
                      <TD>
                        <div className="flex gap-1">
                          {r.status === "PENDING" && (
                            <>
                              <form action={approveRefund}><input type="hidden" name="id" value={r.id} /><Button type="submit" size="sm">Зөвшөөрөх</Button></form>
                              <form action={rejectRefund}><input type="hidden" name="id" value={r.id} /><Button type="submit" size="sm" variant="outline">Татгалзах</Button></form>
                            </>
                          )}
                          {r.status === "APPROVED" && (
                            <form action={payRefund}><input type="hidden" name="id" value={r.id} /><Button type="submit" size="sm" variant="secondary">Олгосон гэж тэмдэглэх</Button></form>
                          )}
                        </div>
                      </TD>
                    )}
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} makeHref={(p) => `/refunds?status=${sp.status ?? ""}&page=${p}`} />
          </>
        )}
      </Card>
    </div>
  );
}
