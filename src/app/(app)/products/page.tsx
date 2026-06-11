import Link from "next/link";
import { Plus, Pencil, FolderTree, Power } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { IconLink } from "@/components/tooltip-icon-link";
import { money } from "@/lib/format";
import { toggleProduct } from "./actions";

export const dynamic = "force-dynamic";

const PRICING_LABELS: Record<string, string> = {
  FIXED: "Тогтмол", PERCENT_OF_VALUATION: "Үнэлгээний %", DURATION_BASED: "Хугацаагаар", VEHICLE_BASED: "Тээврээр",
};

export default async function ProductsPage() {
  const products = await prisma.insuranceProduct.findMany({
    orderBy: [{ company: { name: "asc" } }, { name: "asc" }],
    include: { company: true, category: true, subcategory: true },
  });
  return (
    <div>
      <PageHeader
        title="Бүтээгдэхүүн / Тариф"
        subtitle={`Нийт ${products.length} бүтээгдэхүүн`}
        actions={
          <div className="flex gap-2">
            <Link href="/products/categories"><Button variant="outline"><FolderTree className="h-4 w-4" /> Ангилал удирдах</Button></Link>
            <Link href="/products/new"><Button><Plus className="h-4 w-4" /> Шинэ бүтээгдэхүүн</Button></Link>
          </div>
        }
      />
      <Card>
        {products.length === 0 ? (
          <EmptyState title="Бүтээгдэхүүн алга" hint="«Шинэ бүтээгдэхүүн» товчоор нэмнэ үү." />
        ) : (
          <Table>
            <THead><TR><TH>Нэр</TH><TH>Компани</TH><TH>Ангилал</TH><TH>Үнэ тооцох</TH><TH>Суурь / Хувь</TH><TH>Доод</TH><TH>Хугацаа</TH><TH>Статус</TH><TH>Үйлдэл</TH></TR></THead>
            <TBody>
              {products.map((p) => (
                <TR key={p.id}>
                  <TD className="font-medium">{p.name}</TD>
                  <TD>{p.company.name}</TD>
                  <TD>{p.category.name}{p.subcategory ? ` / ${p.subcategory.name}` : ""}</TD>
                  <TD><Badge tone="blue">{PRICING_LABELS[p.pricingType]}</Badge></TD>
                  <TD>{p.pricingType === "PERCENT_OF_VALUATION" ? `${Number(p.premiumRate)}%` : money(Number(p.basePremium))}</TD>
                  <TD>{Number(p.minPremium) > 0 ? money(Number(p.minPremium)) : "—"}</TD>
                  <TD>{p.durations.join(", ")} жил</TD>
                  <TD><Badge tone={p.isActive ? "green" : "gray"}>{p.isActive ? "Идэвхтэй" : "Идэвхгүй"}</Badge></TD>
                  <TD>
                    <div className="flex items-center gap-1">
                      <IconLink href={`/products/${p.id}/edit`} label="Засах"><Pencil className="h-4 w-4" /></IconLink>
                      <form action={toggleProduct.bind(null, p.id)}>
                        <button type="submit" title={p.isActive ? "Идэвхгүй болгох" : "Идэвхжүүлэх"} className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700">
                          <Power className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
