import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { fmtDateTime } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const s = await getSession();
  if (!s || !can(s.role, "audit.view")) redirect("/dashboard");
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));
  const where = q
    ? {
        OR: [
          { action: { contains: q, mode: "insensitive" as const } },
          { entityType: { contains: q, mode: "insensitive" as const } },
          { user: { name: { contains: q, mode: "insensitive" as const } } },
        ],
      }
    : {};
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { user: true },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return (
    <div>
      <PageHeader title="Аудит лог" subtitle={`Нийт ${total} бичлэг`} />
      <Card>
        <form className="flex gap-2 border-b border-ink-100 p-3">
          <Input name="q" defaultValue={q} placeholder="Үйлдэл, төрөл, хэрэглэгчээр хайх…" className="max-w-sm" />
          <Button type="submit" variant="secondary">Хайх</Button>
        </form>
        {logs.length === 0 ? (
          <EmptyState title="Лог олдсонгүй" />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Огноо</TH><TH>Хэрэглэгч</TH><TH>Үйлдэл</TH><TH>Объект</TH><TH>Шинэ утга</TH></TR></THead>
              <TBody>
                {logs.map((l) => (
                  <TR key={l.id}>
                    <TD className="whitespace-nowrap">{fmtDateTime(l.createdAt)}</TD>
                    <TD>{l.user?.name ?? "Систем"}</TD>
                    <TD><Badge tone="blue">{l.action}</Badge></TD>
                    <TD>{l.entityType}{l.entityId ? <code className="ml-1 text-[10px] text-ink-400">{l.entityId.slice(0, 8)}…</code> : null}</TD>
                    <TD className="max-w-[360px]">
                      <code className="block truncate text-[11px] text-ink-500" title={JSON.stringify(l.newValue)}>
                        {l.newValue ? JSON.stringify(l.newValue) : "—"}
                      </code>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} makeHref={(p) => `/audit?q=${encodeURIComponent(q)}&page=${p}`} />
          </>
        )}
      </Card>
    </div>
  );
}
