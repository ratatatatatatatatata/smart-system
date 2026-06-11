"use client";

import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function GovLookup({ serviceName, slug }: { serviceName: string; slug: string }) {
  const [plate, setPlate] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Record<string, string> | null>(null);
  const [err, setErr] = useState("");

  async function search() {
    setBusy(true); setErr(""); setResult(null);
    const r = await fetch(`/api/mock/vehicle?plate=${encodeURIComponent(plate)}`);
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error ?? "Олдсонгүй"); return; }
    const base: Record<string, string> = {
      "Улсын дугаар": d.plateNumber, "Марк, загвар": `${d.brand} ${d.model}`, "Он": String(d.year),
    };
    if (slug.includes("inspection")) {
      base["Оношлогооны үр дүн"] = d.inspectionPassed ? "Тэнцсэн" : "Тэнцээгүй";
      base["Дараагийн оношлогоо"] = `${new Date().getFullYear() + 1}-03-01`;
    } else if (slug === "vehicle-tax") {
      base["Татварын төлөв"] = d.taxPaid ? "Төлсөн" : "Төлөгдөөгүй";
      base["Жилийн татвар"] = "72,000 ₮";
    } else if (slug === "vehicle-fines") {
      base["Торгууль"] = d.hasFines ? "1 зөрчил — 100,000 ₮" : "Зөрчилгүй";
    } else {
      base["Сүүлийн шилжилт"] = "2023-08-14";
      base["Өмчлөгчийн тоо"] = "2";
    }
    setResult(base);
  }

  return (
    <Card className="max-w-xl">
      <CardContent className="space-y-4">
        <div>
          <Label>Улсын дугаар</Label>
          <div className="flex gap-2">
            <Input value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} placeholder="1234УБА" />
            <Button type="button" onClick={search} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Шалгах
            </Button>
          </div>
          {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
        </div>
        {result && (
          <div className="rounded-xl bg-ink-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <h3 className="font-semibold">{serviceName}</h3>
              <Badge tone="amber">Демо мэдээлэл</Badge>
            </div>
            <dl className="space-y-1.5 text-sm">
              {Object.entries(result).map(([k, v]) => (
                <div key={k} className="flex justify-between"><dt className="text-ink-400">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </div>
        )}
        <p className="text-xs text-ink-400">Энэ хуудас mock өгөгдөл ашиглана. Бодит хувилбарт ХУР / төрийн API-тай холбоно.</p>
      </CardContent>
    </Card>
  );
}
