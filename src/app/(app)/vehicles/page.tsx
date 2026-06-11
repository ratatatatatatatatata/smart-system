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

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));
  const where = q
    ? {
        OR: [
          { plateNumber: { contains: q.toUpperCase() } },
          { brand: { contains: q, mode: "insensitive" as const } },
          { model: { contains: q, mode: "insensitive" as const } },
          { ownerRegister: { contains: q.toUpperCase() } },
        ],
      }
    : {};
  const [vehicles, total] = await Promise.all([
    prisma.vehicle.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { customer: true },
    }),
    prisma.vehicle.count({ where }),
  ]);

  return (
    <div>
      <PageHeader
        title="Тээврийн хэрэгсэл"
        subtitle={`Нийт ${total} тээврийн хэрэгсэл`}
        actions={<Link href="/vehicles/new"><Button><Plus className="h-4 w-4" /> Шинэ тээвэр</Button></Link>}
      />
      <Card>
        <form className="border-b border-ink-100 p-3">
          <Input name="q" defaultValue={q} placeholder="Улсын дугаар, марк, регистрээр хайх…" className="max-w-sm" />
        </form>
        {vehicles.length === 0 ? (
          <EmptyState title="Тээврийн хэрэгсэл олдсонгүй" hint={q ? "Хайлтын утгаа өөрчилж үзнэ үү." : "«Шинэ тээвэр» товчоор бүртгэл үүсгэнэ үү."} />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Улсын дугаар</TH><TH>Марк / Загвар</TH><TH>Он</TH><TH>Мотор</TH><TH>Эзэмшигч</TH><TH>Оношлогоо</TH><TH>Татвар</TH><TH>Торгууль</TH><TH>Үйлдэл</TH></TR></THead>
              <TBody>
                {vehicles.map((v) => (
                  <TR key={v.id}>
                    <TD><code className="text-xs font-semibold">{v.plateNumber}</code></TD>
                    <TD className="font-medium">{v.brand} {v.model}</TD>
                    <TD>{v.year}</TD>
                    <TD>{v.engineCapacity ? `${v.engineCapacity}cc` : "—"}</TD>
                    <TD>{v.customer ? `${v.customer.lastName} ${v.customer.firstName}` : v.ownerRegister ?? "—"}</TD>
                    <TD><Badge tone={v.inspectionPassed ? "green" : "red"}>{v.inspectionPassed ? "Тэнцсэн" : "Үгүй"}</Badge></TD>
                    <TD><Badge tone={v.taxPaid ? "green" : "amber"}>{v.taxPaid ? "Төлсөн" : "Үгүй"}</Badge></TD>
                    <TD><Badge tone={v.hasFines ? "red" : "gray"}>{v.hasFines ? "Тийм" : "Үгүй"}</Badge></TD>
                    <TD><IconLink href={`/vehicles/${v.id}/edit`} label="Засах"><Pencil className="h-4 w-4" /></IconLink></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} makeHref={(p) => `/vehicles?q=${encodeURIComponent(q)}&page=${p}`} />
          </>
        )}
      </Card>
    </div>
  );
}
