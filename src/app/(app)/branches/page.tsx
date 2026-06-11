import Link from "next/link";
import { Plus, Pencil } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { IconLink } from "@/components/tooltip-icon-link";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BranchesPage() {
  const branches = await prisma.branch.findMany({
    orderBy: { name: "asc" },
    include: { manager: true, _count: { select: { users: true, contracts: true } } },
  });
  return (
    <div>
      <PageHeader
        title="Салбар"
        subtitle="Салбар нэгжүүд, төлөвлөгөө, менежерүүд"
        actions={<Link href="/branches/new"><Button><Plus className="h-4 w-4" /> Шинэ салбар</Button></Link>}
      />
      <Card>
        {branches.length === 0 ? (
          <EmptyState title="Салбар бүртгэгдээгүй байна" />
        ) : (
          <Table>
            <THead>
              <TR><TH>Нэр</TH><TH>Хаяг</TH><TH>Менежер</TH><TH>Төлөвлөгөө</TH><TH>Ажилтан</TH><TH>Гэрээ</TH><TH>Статус</TH><TH>Үйлдэл</TH></TR>
            </THead>
            <TBody>
              {branches.map((b) => (
                <TR key={b.id}>
                  <TD className="font-medium">{b.name}</TD>
                  <TD className="max-w-[220px] truncate">{b.address || "—"}</TD>
                  <TD>{b.manager?.name ?? "—"}</TD>
                  <TD>{money(Number(b.salesTarget))}</TD>
                  <TD>{b._count.users}</TD>
                  <TD>{b._count.contracts}</TD>
                  <TD><Badge tone={b.isActive ? "green" : "gray"}>{b.isActive ? "Идэвхтэй" : "Идэвхгүй"}</Badge></TD>
                  <TD><IconLink href={`/branches/${b.id}/edit`} title="Засах" icon={Pencil} /></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
