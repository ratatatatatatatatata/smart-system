import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { money, fmtDate, fmtDateTime } from "@/lib/format";
import { PAYMENT_STATUS } from "@/lib/status";
import type { Prisma, PaymentStatus } from "@prisma/client";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { markPaymentPaid } from "../contracts/actions";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 15;

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string; page?: string }> }) {
  const sp = await searchParams;
  const s = await getSession();
  const page = Math.max(1, Number(sp.page ?? 1));
  const where: Prisma.PaymentWhereInput = {};
  if (sp.q) {
    where.OR = [
      { invoiceNumber: { contains: sp.q, mode: "insensitive" } },
      { contract: { contractNumber: { contains: sp.q, mode: "insensitive" } } },
      { contract: { customer: { registerNumber: { contains: sp.q.toUpperCase() } } } },
    ];
  }
  if (sp.status && sp.status in PAYMENT_STATUS) where.status = sp.status as PaymentStatus;
  if (sp.from || sp.to) {
    where.createdAt = {};
    if (sp.from) where.createdAt.gte = new Date(sp.from);
    if (sp.to) { const t = new Date(sp.to); t.setHours(23, 59, 59); where.createdAt.lte = t; }
  }
  if (s?.role === "BRANCH_MANAGER" && s.branchId) where.contract = { ...(where.contract as object), branchId: s.branchId };

  const [payments, total, sums] = await Promise.all([
    prisma.payment.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { contract: { include: { customer: true, company: true } } },
    }),
    prisma.payment.count({ where }),
    prisma.payment.aggregate({ where: { ...where, status: "PAID" }, _sum: { amount: true } }),
  ]);

  return (
    <div>
      <PageHeader title="Төлбөр" subtitle={`Нийт ${total} гүйлгээ · Төлөгдсөн дүн ${money(Number(sums._sum.amount ?? 0))}`} />
      <Card>
        <form method="GET" className="grid gap-2 border-b border-ink-100 p-3 sm:grid-cols-5">
          <Input name="q" defaultValue={sp.q ?? ""} placeholder="Нэхэмжлэх, гэрээ, регистр…" />
          <Input name="from" type="date" defaultValue={sp.from ?? ""} />
          <Input name="to" type="date" defaultValue={sp.to ?? ""} />
          <Select name="status" defaultValue={sp.status ?? ""}>
            <option value="">Бүх статус</option>
            {Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
          <Button type="submit" variant="secondary">Шүүх</Button>
        </form>
        {payments.length === 0 ? (
          <EmptyState title="Төлбөр олдсонгүй" />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Нэхэмжлэх</TH><TH>Гэрээ</TH><TH>Харилцагч</TH><TH>Компани</TH><TH className="text-right">Дүн</TH><TH>Статус</TH><TH>Огноо</TH><TH>Төлсөн</TH><TH>Үйлдэл</TH></TR></THead>
              <TBody>
                {payments.map((p) => (
                  <TR key={p.id}>
                    <TD><code className="text-xs">{p.invoiceNumber}</code></TD>
                    <TD><Link href={`/contracts/${p.contractId}`} className="text-brand-700 hover:underline">{p.contract.contractNumber}</Link></TD>
                    <TD>{p.contract.customer.lastName} {p.contract.customer.firstName}</TD>
                    <TD>{p.contract.company.name}</TD>
                    <TD className="text-right font-medium tabular-nums">{money(Number(p.amount))}</TD>
                    <TD><StatusBadge map={PAYMENT_STATUS} value={p.status} /></TD>
                    <TD>{fmtDate(p.createdAt)}</TD>
                    <TD>{p.paidAt ? fmtDateTime(p.paidAt) : "—"}</TD>
                    <TD>
                      {p.status !== "PAID" && p.status !== "FAILED" ? (
                        <form action={markPaymentPaid}>
                          <input type="hidden" name="paymentId" value={p.id} />
                          <Button type="submit" size="sm" variant="outline">Төлсөн (демо)</Button>
                        </form>
                      ) : p.status === "PAID" ? (
                        <a href={`/api/payments/${p.id}/receipt`} target="_blank" className="text-sm text-brand-700 hover:underline">Баримт</a>
                      ) : "—"}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} makeHref={(p) => `/payments?${new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v)) as Record<string, string>, page: String(p) })}`} />
          </>
        )}
      </Card>
    </div>
  );
}
