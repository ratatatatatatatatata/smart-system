import Link from "next/link";
import { Plus, Pencil, Trash2, Plug, PlugZap } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { IconLink } from "@/components/tooltip-icon-link";
import { deleteCompany } from "./actions";

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const session = await requireSession();
  const companies = await prisma.insuranceCompany.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { contracts: true, products: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Даатгалын компани"
        subtitle="Хамтрагч даатгалын компаниудын бүртгэл"
        actions={
          <Link href="/companies/new">
            <Button><Plus className="h-4 w-4" /> Шинэ компани</Button>
          </Link>
        }
      />
      <Card>
        {companies.length === 0 ? (
          <EmptyState title="Даатгалын компани бүртгэгдээгүй байна" hint="«Шинэ компани» товчоор эхний компаниа нэмнэ үү." />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Компани</TH><TH>Холбоо барих</TH><TH>Шимтгэл</TH><TH>Бүтээгдэхүүн</TH><TH>Гэрээ</TH><TH>API</TH><TH>Статус</TH><TH>Үйлдэл</TH>
              </TR>
            </THead>
            <TBody>
              {companies.map((c) => (
                <TR key={c.id}>
                  <TD className="font-medium">{c.name}</TD>
                  <TD>
                    <p>{c.contactPerson || "—"}</p>
                    <p className="text-xs text-ink-700/60">{c.phone || c.email || ""}</p>
                  </TD>
                  <TD>{Number(c.commissionPct)}%</TD>
                  <TD>{c._count.products}</TD>
                  <TD>{c._count.contracts}</TD>
                  <TD>
                    {c.apiConnected ? (
                      <span className="inline-flex items-center gap-1 text-xs text-brand-700"><PlugZap className="h-3.5 w-3.5" /> Холбогдсон</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-ink-700/60"><Plug className="h-3.5 w-3.5" /> Холбогдоогүй</span>
                    )}
                  </TD>
                  <TD><Badge tone={c.isActive ? "green" : "gray"}>{c.isActive ? "Идэвхтэй" : "Идэвхгүй"}</Badge></TD>
                  <TD>
                    <div className="flex items-center gap-1">
                      <IconLink href={`/companies/${c.id}/edit`} title="Засах" icon={Pencil} />
                      {session.role === "SUPER_ADMIN" && (
                        <form action={deleteCompany.bind(null, c.id)}>
                          <button title="Устгах" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-red-600 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </form>
                      )}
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
