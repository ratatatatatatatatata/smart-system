"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Calculator, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { money } from "@/lib/format";
import { quoteAction } from "../contracts/actions";
import { createAutoContract } from "./actions";
import type { PremiumResult } from "@/lib/premium";

type Opt = { id: string; name: string };

export function AutoFlow({
  defaultBranchId, products, branches,
}: {
  defaultBranchId: string;
  products: (Opt & { durations: number[] })[];
  branches: Opt[];
}) {
  const router = useRouter();
  const [register, setRegister] = useState("");
  const [citizen, setCitizen] = useState<{ lastName: string; firstName: string; phone?: string } | null>(null);
  const [plate, setPlate] = useState("");
  const [veh, setVeh] = useState<{ brand: string; model: string; year: number; engineCapacity: number; hasTrailer?: boolean } | null>(null);
  const [productId, setProductId] = useState("");
  const [branchId, setBranchId] = useState(defaultBranchId);
  const [exp, setExp] = useState(5);
  const [engine, setEngine] = useState(0);
  const [trailer, setTrailer] = useState(false);
  const [coDriver, setCoDriver] = useState(false);
  const [coDriverName, setCoDriverName] = useState("");
  const [valuation, setValuation] = useState(0);
  const [duration, setDuration] = useState(1);
  const [calc, setCalc] = useState<PremiumResult | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const product = products.find((p) => p.id === productId);

  async function lookupCitizen() {
    setMsg("");
    const r = await fetch(`/api/mock/citizen?register=${encodeURIComponent(register)}`);
    const d = await r.json();
    if (!r.ok) { setMsg(d.error ?? "Иргэн олдсонгүй"); setCitizen(null); return; }
    setCitizen(d);
  }
  async function lookupVehicle() {
    setMsg("");
    const r = await fetch(`/api/mock/vehicle?plate=${encodeURIComponent(plate)}`);
    const d = await r.json();
    if (!r.ok) { setMsg(d.error ?? "Тээвэр олдсонгүй"); setVeh(null); return; }
    setVeh(d);
    setEngine(d.engineCapacity ?? 0);
    setTrailer(!!d.hasTrailer);
  }
  async function runCalc() {
    if (!productId) { setMsg("Бүтээгдэхүүн сонгоно уу"); return; }
    setBusy(true); setMsg(""); setCalc(null);
    const res = await quoteAction({
      insuranceCompanyId: "", categoryId: "", productId,
      valuationAmount: valuation, durationYears: duration,
      engineCapacity: engine, hasTrailer: trailer, driverExperienceYears: exp,
    });
    setBusy(false);
    if ("error" in res) { setMsg(res.error); return; }
    setCalc(res);
  }
  async function submit(payNow: boolean) {
    if (!citizen || !veh || !productId || !calc) { setMsg("Бүх мэдээллийг бөглөж, тооцоолол хийнэ үү."); return; }
    if (!branchId) { setMsg("Салбар сонгоно уу."); return; }
    setBusy(true); setMsg("");
    try {
      const r = await createAutoContract({
        productId, branchId,
        registerNumber: register, lastName: citizen.lastName, firstName: citizen.firstName, phone: citizen.phone,
        plateNumber: plate, brand: veh.brand, model: veh.model, year: veh.year,
        engineCapacity: engine, hasTrailer: trailer,
        driverExperienceYears: exp, hasCoDriver: coDriver, coDriverName: coDriver ? coDriverName : undefined,
        valuationAmount: valuation, durationYears: duration, payNow,
      });
      router.push(`/contracts/${r.id}${payNow ? "?pay=1" : ""}`);
    } catch {
      setBusy(false); setMsg("Гэрээ үүсгэхэд алдаа гарлаа.");
    }
  }

  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>1. Даатгуулагч</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Регистрийн дугаар</Label>
              <div className="flex gap-2">
                <Input value={register} onChange={(e) => setRegister(e.target.value.toUpperCase())} placeholder="УБ12345678" />
                <Button type="button" variant="outline" onClick={lookupCitizen}><Search className="h-4 w-4" /> Лавлах</Button>
              </div>
            </div>
            {citizen && (
              <div className="rounded-lg bg-brand-50 p-3 text-sm">
                <b>{citizen.lastName} {citizen.firstName}</b>{citizen.phone ? ` · ${citizen.phone}` : ""} <span className="text-ink-400">(mock)</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>2. Тээврийн хэрэгсэл</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Улсын дугаар</Label>
              <div className="flex gap-2">
                <Input value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} placeholder="1234УБА" />
                <Button type="button" variant="outline" onClick={lookupVehicle}><Search className="h-4 w-4" /> Лавлах</Button>
              </div>
            </div>
            {veh && (
              <div className="rounded-lg bg-brand-50 p-3 text-sm">
                <b>{veh.brand} {veh.model}</b> · {veh.year} он · {veh.engineCapacity}cc <span className="text-ink-400">(mock)</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Мотор багтаамж (cc)</Label>
                <Input type="number" value={engine || ""} onChange={(e) => setEngine(Number(e.target.value))} />
              </div>
              <div>
                <Label>Жолооны туршлага (жил)</Label>
                <Input type="number" value={exp} onChange={(e) => setExp(Number(e.target.value))} />
              </div>
            </div>
            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={trailer} onChange={(e) => setTrailer(e.target.checked)} className="h-4 w-4 accent-brand-600" /> Чиргүүлтэй</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={coDriver} onChange={(e) => setCoDriver(e.target.checked)} className="h-4 w-4 accent-brand-600" /> Хамтран жолоодогчтой</label>
            </div>
            {coDriver && (
              <div>
                <Label>Хамтран жолоодогчийн нэр</Label>
                <Input value={coDriverName} onChange={(e) => setCoDriverName(e.target.value)} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>3. Бүтээгдэхүүн ба тооцоолол</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Даатгалын бүтээгдэхүүн</Label>
              <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">— Сонгох —</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
              {products.length === 0 && <p className="mt-1 text-xs text-amber-600">Тээврийн бүтээгдэхүүн бүртгээгүй байна. «Бүтээгдэхүүн» цэснээс нэмнэ үү.</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Үнэлгээ (₮)</Label>
                <Input type="number" value={valuation || ""} onChange={(e) => setValuation(Number(e.target.value))} />
              </div>
              <div>
                <Label>Хугацаа</Label>
                <Select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                  {(product?.durations?.length ? product.durations : [1, 2, 3]).map((d) => <option key={d} value={d}>{d} жил</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label>Салбар</Label>
              <Select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                <option value="">— Сонгох —</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </div>
            <Button type="button" variant="secondary" onClick={runCalc} disabled={busy} className="w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />} Хураамж тооцох
            </Button>
            {calc && (
              <div className="rounded-xl bg-ink-50 p-4 text-sm">
                {calc.breakdown.map((b, i) => (
                  <div key={i} className="flex justify-between py-0.5 text-ink-500"><span>{b.label}</span><span className="tabular-nums">{money(Math.round(b.value))}</span></div>
                ))}
                <div className="mt-2 flex justify-between border-t border-ink-200 pt-2"><span>Хураамж</span><b className="tabular-nums">{money(calc.premiumAmount)}</b></div>
                <div className="flex justify-between"><span>Платформын шимтгэл</span><b className="tabular-nums">{money(calc.platformFee)}</b></div>
                <div className="flex justify-between text-base"><span className="font-semibold">Нийт</span><b className="tabular-nums text-brand-700">{money(calc.totalPayment)}</b></div>
              </div>
            )}
            {msg && <p className="text-sm text-red-600">{msg}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => submit(false)} disabled={busy} className="flex-1">Ноорог</Button>
              <Button type="button" onClick={() => submit(true)} disabled={busy} className="flex-1">Төлбөр төлөх</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
