import { Power } from "lucide-react";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toggleFeeRule, toggleCommissionRule } from "./actions";
import { FeeForms } from "./fee-forms";

export const dynamic = "force-dynamic";

export default async function FeesPage() {
  const [feeRules, commissionRules, products] = await Promise.all([
    prisma.platformFeeRule.findMany({ include: { product: true }, orderBy: { name: "asc" } }),
    prisma.commissionRule.findMany({ include: { product: true }, orderBy: { name: "asc" } }),
    prisma.insuranceProduct.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="Шимтгэл, хураамжийн тохиргоо" subtitle="Платформын шимтгэл болон комиссын дүрэм. Бүтээгдэхүүнгүй дүрэм нь глобал үйлчилнэ." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Платформын шимтгэлийн дүрэм</CardTitle></CardHeader>
            <Table>
              <THead><TR><TH>Нэр</TH><TH>Төрөл</TH><TH>Утга</TH><TH>Бүтээгдэхүүн</TH><TH>Статус</TH><TH>Үйлдэл</TH></TR></THead>
              <TBody>
                {feeRules.map((r) => (
                  <TR key={r.id}>
                    <TD className="font-medium">{r.name}</TD>
                    <TD>{r.feeType === "FIXED" ? "Тогтмол" : "Хувь"}</TD>
                    <TD className="tabular-nums">{r.feeType === "FIXED" ? money(Number(r.value)) : `${Number(r.value)}%`}</TD>
                    <TD>{r.product?.name ?? <Badge tone="blue">Глобал</Badge>}</TD>
                    <TD><Badge tone={r.isActive ? "green" : "gray"}>{r.isActive ? "Идэвхтэй" : "Идэвхгүй"}</Badge></TD>
                    <TD>
                      <form action={toggleFeeRule}>
                        <input type="hidden" name="id" value={r.id} />
                        <button type="submit" className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700" title="Асаах/Унтраах"><Power className="h-4 w-4" /></button>
                      </form>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>
          <Card>
            <CardHeader><CardTitle>Комиссын дүрэм</CardTitle></CardHeader>
            <Table>
              <THead><TR><TH>Нэр</TH><TH>Брокер %</TH><TH>Агент %</TH><TH>Даатгагч %</TH><TH>Бүтээгдэхүүн</TH><TH>Статус</TH><TH>Үйлдэл</TH></TR></THead>
              <TBody>
                {commissionRules.map((r) => (
                  <TR key={r.id}>
                    <TD className="font-medium">{r.name}</TD>
                    <TD className="tabular-nums">{Number(r.brokerPct)}%</TD>
                    <TD className="tabular-nums">{Number(r.agentPct)}%</TD>
                    <TD className="tabular-nums">{Number(r.insurerPct)}%</TD>
                    <TD>{r.product?.name ?? <Badge tone="blue">Глобал</Badge>}</TD>
                    <TD><Badge tone={r.isActive ? "green" : "gray"}>{r.isActive ? "Идэвхтэй" : "Идэвхгүй"}</Badge></TD>
                    <TD>
                      <form action={toggleCommissionRule}>
                        <input type="hidden" name="id" value={r.id} />
                        <button type="submit" className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700" title="Асаах/Унтраах"><Power className="h-4 w-4" /></button>
                      </form>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>
        </div>
        <FeeForms products={products.map((p) => ({ id: p.id, name: p.name }))} />
      </div>
    </div>
  );
}
