import Link from "next/link";
import { Plus, Pencil, KeyRound } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconLink } from "@/components/tooltip-icon-link";
import { ROLE_LABELS } from "@/lib/rbac";
import { resetPassword } from "./actions";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" }, include: { branch: true } });
  return (
    <div>
      <PageHeader
        title="Хэрэглэгч"
        subtitle="Системийн хэрэглэгчид ба эрхийн тохиргоо"
        actions={<Link href="/users/new"><Button><Plus className="h-4 w-4" /> Шинэ хэрэглэгч</Button></Link>}
      />
      <Card>
        <Table>
          <THead><TR><TH>Нэр</TH><TH>Имэйл</TH><TH>Утас</TH><TH>Эрх</TH><TH>Салбар</TH><TH>Статус</TH><TH>Үйлдэл</TH></TR></THead>
          <TBody>
            {users.map((u) => (
              <TR key={u.id}>
                <TD className="font-medium">{u.name}</TD>
                <TD>{u.email}</TD>
                <TD>{u.phone || "—"}</TD>
                <TD>{ROLE_LABELS[u.role]}</TD>
                <TD>{u.branch?.name ?? "—"}</TD>
                <TD><Badge tone={u.isActive ? "green" : "gray"}>{u.isActive ? "Идэвхтэй" : "Идэвхгүй"}</Badge></TD>
                <TD>
                  <div className="flex items-center gap-1">
                    <IconLink href={`/users/${u.id}/edit`} title="Засах" icon={Pencil} />
                    <form action={resetPassword.bind(null, u.id)}>
                      <button title="Нууц үг сэргээх (демо: Demo1234)" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100">
                        <KeyRound className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
