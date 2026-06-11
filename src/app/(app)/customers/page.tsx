import Link from "next/link";
import { Plus, Pencil } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { IconLink } from "@/components/tooltip-icon-link";
import { Pagination } from "@/components/pagination";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 15;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));
  const where = q
    ? {
        OR: [
          { firstName: { contains: q, mode: "insensitive" as const } },
          { lastName: { contains: q, mode: "insensitive" as const } },
          { registerNumber: { contains: q.toUpperCase() } },
          { phone: { contains: q } },
        ],
      }
    : {};
  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { _count: { select: { contracts: true, vehicles: true } } },
    }),
    prisma.customer.count({ where }),
  ]);

  return (
    <div>
      <PageHeader
        title="Харилцагч"
        subtitle={`Нийт ${total} харилцагч`}
        actions={<Link href="/customers/new"><Button><Plus className="h-4 w-4" /> Шинэ харилцагч</Button></Link>}
      />
      <Card>
        <form className="border-b border-ink-100 p-3">
          <Input name="q" defaultValue={q} placeholder="Нэр, регистр, утсаар хайх…" className="max-w-sm" />
        </form>
        {customers.length === 0 ? (
          <EmptyState title="Харилцагч олдсонгүй" hint={q ? "Хайлтын утгаа өөрчилж үзнэ үү." : "«Шинэ харилцагч» товчоор бүртгэл үүсгэнэ үү."} />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Овог нэр</TH><TH>Регистр</TH><TH>Утас</TH><TH>Төрөл</TH><TH>Гэрээ</TH><TH>Тээвэр</TH><TH>Үйлдэл</TH></TR></THead>
              <TBody>
                {customers.map((c) => (
                  <TR key={c.id}>
                    <TD className="font-medium">{c.lastName} {c.firstName}</TD>
                    <TD><code className="text-xs">{c.registerNumber}</code></TD>
                    <TD>{c.phone || "—"}</TD>
                    <TD><Badge tone={c.type === "COMPANY" ? "blue" : "gray"}>{c.type === "COMPANY" ? "Байгууллага" : "Иргэн"}</Badge></TD>
                    <TD>{c._count.contracts}</TD>
                    <TD>{c._count.vehicles}</TD>
                    <TD><IconLink href={`/customers/${c.id}/edit`} title="Засах" icon={Pencil} /></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} totalPages={Math.ceil(total / PAGE_SIZE)} makeHref={(p) => `/customers?q=${encodeURIComponent(q)}&page=${p}`} />
          </>
        )}
      </Card>
    </div>
  );
}
