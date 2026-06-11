"use client";

import { useState } from "react";
import { Upload, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { importContracts, type ImportRow, type ImportResult } from "./actions";

const TEMPLATE = `register,lastName,firstName,phone,product,valuation,duration,plate,branch
УБ12345678,Бат,Дорж,99112233,Жолоочийн хариуцлагын даатгал,15000000,1,1234УБА,Төв салбар`;

export function ImportClient() {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);

  function parseCsv(text: string) {
    setResult(null);
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) { setParseErrors(["CSV хоосон эсвэл толгой мөр дутуу байна."]); setRows([]); return; }
    const header = lines[0].split(",").map((h) => h.trim());
    const idx = (name: string) => header.indexOf(name);
    const required = ["register", "lastName", "firstName", "product", "valuation", "duration"];
    const missing = required.filter((r) => idx(r) === -1);
    if (missing.length) { setParseErrors([`Толгой мөрөнд дутуу багана: ${missing.join(", ")}`]); setRows([]); return; }
    const out: ImportRow[] = [];
    const errs: string[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      const row: ImportRow = {
        register: cols[idx("register")] ?? "", lastName: cols[idx("lastName")] ?? "",
        firstName: cols[idx("firstName")] ?? "", phone: idx("phone") >= 0 ? cols[idx("phone")] : undefined,
        product: cols[idx("product")] ?? "", valuation: Number(cols[idx("valuation")] ?? 0),
        duration: Number(cols[idx("duration")] ?? 1),
        plate: idx("plate") >= 0 ? cols[idx("plate")] : undefined,
        branch: idx("branch") >= 0 ? cols[idx("branch")] : undefined,
      };
      if (!row.register || !row.product) errs.push(`Мөр ${i}: регистр эсвэл бүтээгдэхүүн хоосон`);
      out.push(row);
    }
    setParseErrors(errs);
    setRows(out);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    parseCsv(await f.text());
  }

  async function run() {
    setBusy(true);
    const res = await importContracts(rows);
    setBusy(false);
    setResult(res);
    if (res.created > 0) setRows([]);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardContent className="space-y-3">
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-ink-200 p-8 text-ink-500 hover:border-brand-300 hover:bg-brand-50/40">
              <Upload className="h-8 w-8" />
              <span className="text-sm font-medium">CSV файл сонгох</span>
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={onFile} />
            </label>
            {parseErrors.length > 0 && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                {parseErrors.slice(0, 5).map((e, i) => <p key={i}>{e}</p>)}
              </div>
            )}
          </CardContent>
        </Card>

        {rows.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Урьдчилсан харагдац — {rows.length} мөр</CardTitle>
              <Button onClick={run} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Импортлох
              </Button>
            </CardHeader>
            <Table>
              <THead><TR><TH>#</TH><TH>Регистр</TH><TH>Нэр</TH><TH>Бүтээгдэхүүн</TH><TH>Үнэлгээ</TH><TH>Хугацаа</TH><TH>Улсын №</TH></TR></THead>
              <TBody>
                {rows.slice(0, 50).map((r, i) => (
                  <TR key={i}>
                    <TD>{i + 1}</TD><TD><code className="text-xs">{r.register}</code></TD>
                    <TD>{r.lastName} {r.firstName}</TD><TD>{r.product}</TD>
                    <TD className="tabular-nums">{r.valuation.toLocaleString("en-US")}</TD>
                    <TD>{r.duration} жил</TD><TD>{r.plate ?? "—"}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>
        )}

        {result && (
          <Card>
            <CardContent className="space-y-2">
              <p className="flex items-center gap-2 text-sm font-medium text-brand-700">
                <CheckCircle2 className="h-4 w-4" /> {result.created} гэрээ амжилттай үүслээ (DRAFT).
              </p>
              {result.failed.length > 0 && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <p className="mb-1 flex items-center gap-2 font-medium"><AlertTriangle className="h-4 w-4" /> {result.failed.length} мөр амжилтгүй:</p>
                  {result.failed.slice(0, 10).map((f) => <p key={f.row}>Мөр {f.row}: {f.reason}</p>)}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Card className="h-fit">
        <CardHeader><CardTitle>CSV загвар</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-ink-500">Толгой мөр дараах багануудтай байна. <Badge tone="gray">phone</Badge> <Badge tone="gray">plate</Badge> <Badge tone="gray">branch</Badge> нь заавал биш.</p>
          <pre className="overflow-x-auto rounded-lg bg-ink-900 p-3 text-[11px] leading-relaxed text-ink-100">{TEMPLATE}</pre>
          <a download="contracts-template.csv" href={`data:text/csv;charset=utf-8,\uFEFF${encodeURIComponent(TEMPLATE)}`} className="text-sm font-medium text-brand-700 hover:underline">Загвар татах</a>
          <p className="text-xs text-ink-400">product багана нь бүтээгдэхүүний нэртэй яг таарах ёстой. Бүх гэрээ ноорог статустай үүсэх ба дараа нь төлбөр үүсгэнэ.</p>
        </CardContent>
      </Card>
    </div>
  );
}
