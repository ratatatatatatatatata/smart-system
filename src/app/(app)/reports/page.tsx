import { Download } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { buildReport, REPORT_TYPES, type ReportSP } from "./data";

export const dynamic = "force-dynamic";

export default async function ReportsPage({ searchParams }: { searchParams: Promise<ReportSP> }) {
  const sp = await searchParams;
  const type = sp.type ?? "sales";
  const [report, companies, branches, agents] = await Promise.all([
    buildReport({ ...sp, type }),
    prisma.insuranceCompany.findMany({ orderBy: { name: "asc" } }),
    prisma.branch.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ where: { role: { in: ["AGENT", "BRANCH_MANAGER"] } }, orderBy: { name: "asc" } }),
  ]);
  const exportQs = new URLSearchParams(Object.entries({ ...sp, type }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div>
      <PageHeader
        title="Тайлан"
        subtitle={report.title}
        actions={<a href={`/api/reports/export?${exportQs}`}><Button variant="outline"><Download className="h-4 w-4" /> CSV татах</Button></a>}
      />
      <Card>
        <form method="GET" className="grid gap-2 border-b border-ink-100 p-3 sm:grid-cols-3 lg:grid-cols-7">
          <Select name="type" defaultValue={type} className="lg:col-span-2">
            {REPORT_TYPES.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
          </Select>
          <Input name="from" type="date" defaultValue={sp.from ?? ""} />
          <Input name="to" type="date" defaultValue={sp.to ?? ""} />
          <Select name="company" defaultValue={sp.company ?? ""}>
            <option value="">Бүх компани</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select name="branch" defaultValue={sp.branch ?? ""}>
            <option value="">Бүх салбар</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
          <div className="flex gap-2">
            <Select name="agent" defaultValue={sp.agent ?? ""}>
              <option value="">Бүх агент</option>
              {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </Select>
            <Button type="submit" variant="secondary">Гаргах</Button>
          </div>
        </form>
        {report.rows.length === 0 ? (
          <EmptyState title="Өгөгдөл олдсонгүй" hint="Шүүлтүүрээ өөрчилж үзнэ үү." />
        ) : (
          <Table>
            <THead><TR>{report.headers.map((h) => <TH key={h}>{h}</TH>)}</TR></THead>
            <TBody>
              {report.rows.map((r, i) => (
                <TR key={i}>
                  {r.map((cell, j) => (
                    <TD key={j} className={j === 0 ? "font-medium" : "tabular-nums"}>{cell}</TD>
                  ))}
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
