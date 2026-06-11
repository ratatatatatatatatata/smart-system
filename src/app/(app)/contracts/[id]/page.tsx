import Link from "next/link";
import { notFound } from "next/navigation";
import { FileDown, CreditCard, Ban } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { money, fmtDate, fmtDateTime } from "@/lib/format";
import { CONTRACT_STATUS, PAYMENT_STATUS, REFUND_STATUS } from "@/lib/status";
import { PageHeader } from "@/components/page-header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { cancelContract, createInvoice, markPaymentPaid } from "../actions";
import { QpayModal } from "./qpay-modal";
import { RefundForm } from "./refund-form";
import { Attachments } from "./attachments";

export const dynamic = "force-dynamic";

export default async function ContractDetailPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pay?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await getSession();
  const c = await prisma.contract.findUnique({
    where: { id },
    include: {
      company: true, branch: true, agent: true, customer: true, vehicle: true,
      category: true, subcategory: true, product: true,
      payments: { orderBy: { createdAt: "desc" } },
      refunds: { orderBy: { createdAt: "desc" }, include: { requestedBy: true, approvedBy: true } },
      attachments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!c) notFound();

  const pendingPayment = c.payments.find((p) => p.status === "PENDING" || p.status === "UNPAID");
  const canCancel = !!s && can(s.role, "contract.cancel") && !["CANCELLED", "REFUNDED"].includes(c.status);

  return (
    <div>
      <PageHeader
        title={`Гэрээ ${c.contractNumber}`}
        subtitle={c.policyNumber ? `Даатгалын гэрээний дугаар: ${c.policyNumber}` : "Даатгалын гэрээний дугаар хараахан олгогдоогүй"}
        actions={
          <div className="flex flex-wrap gap-2">
            <a href={`/api/contracts/${c.id}/pdf`} target="_blank"><Button variant="outline"><FileDown className="h-4 w-4" /> PDF (mock)</Button></a>
            {canCancel && (
              <form action={cancelContract}>
                <input type="hidden" name="id" value={c.id} />
                <Button type="submit" variant="danger"><Ban className="h-4 w-4" /> Цуцлах</Button>
              </form>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Гэрээний мэдээлэл</CardTitle>
              <StatusBadge map={CONTRACT_STATUS} value={c.status} />
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <div><dt className="text-ink-400">Компани</dt><dd className="font-medium">{c.company.name}</dd></div>
                <div><dt className="text-ink-400">Бүтээгдэхүүн</dt><dd className="font-medium">{c.product.name}</dd></div>
                <div><dt className="text-ink-400">Ангилал</dt><dd>{c.category.name}{c.subcategory ? ` / ${c.subcategory.name}` : ""}</dd></div>
                <div><dt className="text-ink-400">Салбар / Агент</dt><dd>{c.branch.name} / {c.agent.name}</dd></div>
                <div><dt className="text-ink-400">Харилцагч</dt><dd><Link href={`/customers/${c.customerId}/edit`} className="text-brand-700 hover:underline">{c.customer.lastName} {c.customer.firstName}</Link> ({c.customer.registerNumber})</dd></div>
                <div><dt className="text-ink-400">Тээврийн хэрэгсэл</dt><dd>{c.vehicle ? `${c.vehicle.plateNumber} — ${c.vehicle.brand} ${c.vehicle.model}` : "—"}</dd></div>
                <div><dt className="text-ink-400">Хүчинтэй хугацаа</dt><dd>{fmtDate(c.startDate)} → {fmtDate(c.endDate)} ({c.durationYears} жил)</dd></div>
                <div><dt className="text-ink-400">Үнэлгээ</dt><dd>{money(Number(c.valuationAmount))}</dd></div>
                {c.notes && <div className="sm:col-span-2"><dt className="text-ink-400">Тэмдэглэл</dt><dd>{c.notes}</dd></div>}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Төлбөр</CardTitle></CardHeader>
            <CardContent>
              {c.payments.length === 0 ? (
                <div className="flex items-center justify-between rounded-lg bg-ink-50 p-4 text-sm">
                  <span>Нэхэмжлэх үүсээгүй байна.</span>
                  {!["CANCELLED", "REFUNDED"].includes(c.status) && (
                    <form action={createInvoice}>
                      <input type="hidden" name="id" value={c.id} />
                      <Button type="submit" size="sm"><CreditCard className="h-4 w-4" /> Нэхэмжлэх үүсгэх</Button>
                    </form>
                  )}
                </div>
              ) : (
                <Table>
                  <THead><TR><TH>Нэхэмжлэх</TH><TH>Дүн</TH><TH>Төрөл</TH><TH>Статус</TH><TH>Төлсөн огноо</TH><TH>Үйлдэл</TH></TR></THead>
                  <TBody>
                    {c.payments.map((p) => (
                      <TR key={p.id}>
                        <TD><code className="text-xs">{p.invoiceNumber}</code></TD>
                        <TD className="font-medium tabular-nums">{money(Number(p.amount))}</TD>
                        <TD>{p.method}</TD>
                        <TD><StatusBadge map={PAYMENT_STATUS} value={p.status} /></TD>
                        <TD>{p.paidAt ? fmtDateTime(p.paidAt) : "—"}</TD>
                        <TD>
                          {p.status !== "PAID" && p.status !== "FAILED" && (
                            <div className="flex items-center gap-2">
                              <QpayModal
                                autoOpen={sp.pay === "1" && p.id === pendingPayment?.id}
                                invoiceNumber={p.invoiceNumber}
                                amount={Number(p.amount)}
                                qrText={p.qrText ?? ""}
                                markPaidAction={markPaymentPaid}
                                paymentId={p.id}
                              />
                            </div>
                          )}
                          {p.status === "PAID" && (
                            <a href={`/api/payments/${p.id}/receipt`} target="_blank" className="text-sm text-brand-700 hover:underline">Баримт</a>
                          )}
                        </TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card id="refund">
            <CardHeader><CardTitle>Буцаалт</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {c.refunds.length > 0 && (
                <Table>
                  <THead><TR><TH>Огноо</TH><TH>Дүн</TH><TH>Шалтгаан</TH><TH>Хүсэлт гаргасан</TH><TH>Статус</TH></TR></THead>
                  <TBody>
                    {c.refunds.map((r) => (
                      <TR key={r.id}>
                        <TD>{fmtDate(r.createdAt)}</TD>
                        <TD className="tabular-nums">{money(Number(r.amount))}</TD>
                        <TD className="max-w-[220px] truncate" title={r.reason}>{r.reason}</TD>
                        <TD>{r.requestedBy.name}</TD>
                        <TD><StatusBadge map={REFUND_STATUS} value={r.status} /></TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              )}
              {["PAID", "ACTIVE"].includes(c.status) && !c.refunds.some((r) => r.status === "PENDING") ? (
                <RefundForm contractId={c.id} maxAmount={Number(c.totalPayment)} />
              ) : (
                c.refunds.length === 0 && <p className="text-sm text-ink-400">Зөвхөн төлөгдсөн/идэвхтэй гэрээнд буцаалтын хүсэлт гаргана.</p>
              )}
            </CardContent>
          </Card>

          <Attachments contractId={c.id} attachments={c.attachments.map((a) => ({ id: a.id, fileName: a.fileName, createdAt: a.createdAt.toISOString() }))} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Төлбөрийн дүн</CardTitle></CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-ink-400">Даатгалын хураамж</dt><dd className="tabular-nums">{money(Number(c.premiumAmount))}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-400">Платформын шимтгэл</dt><dd className="tabular-nums">{money(Number(c.platformFee))}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-400">Брокерын шимтгэл</dt><dd className="tabular-nums">{money(Number(c.brokerCommission))}</dd></div>
                <div className="flex justify-between border-t border-ink-100 pt-2 text-base"><dt className="font-semibold">Нийт төлбөр</dt><dd className="font-bold tabular-nums text-brand-700">{money(Number(c.totalPayment))}</dd></div>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Бусад</CardTitle></CardHeader>
            <CardContent className="text-sm text-ink-500">
              <p>Үүсгэсэн: {fmtDateTime(c.createdAt)}</p>
              {c.paidAt && <p>Төлөгдсөн: {fmtDateTime(c.paidAt)}</p>}
              {c.customRate && <p>Тусгай тариф: {Number(c.customRate)}%</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
