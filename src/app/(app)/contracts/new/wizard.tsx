"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, ChevronLeft, ChevronRight, Calculator, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { money } from "@/lib/format";
import { quoteAction, createContract } from "../actions";
import type { PremiumResult } from "@/lib/premium";

const STEPS = [
  "Бүтээгдэхүүн", "Харилцагч", "Тээвэр", "Үнэлгээ", "Тооцоолол", "Тэмдэглэл", "Баталгаажуулалт",
];

const schema = z.object({
  companyId: z.string().min(1, "Компани сонгоно уу"),
  categoryId: z.string().min(1, "Ангилал сонгоно уу"),
  subcategoryId: z.string().optional(),
  productId: z.string().min(1, "Бүтээгдэхүүн сонгоно уу"),
  branchId: z.string().min(1, "Салбар сонгоно уу"),
  customerId: z.string().min(1, "Харилцагч сонгоно уу"),
  vehicleId: z.string().optional(),
  valuationAmount: z.coerce.number().min(0),
  durationYears: z.coerce.number().int().min(1).max(3),
  customRate: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

type Opt = { id: string; name: string };

export function ContractWizard({
  defaultBranchId, companies, categories, subcategories, products, branches, customers, vehicles,
}: {
  defaultBranchId: string;
  companies: Opt[];
  categories: (Opt & { isVehicle: boolean })[];
  subcategories: (Opt & { categoryId: string })[];
  products: { id: string; name: string; companyId: string; categoryId: string; subcategoryId: string | null; pricingType: string; durations: number[]; isVehicle: boolean; premiumRate: number }[];
  branches: Opt[];
  customers: (Opt & { registerNumber: string })[];
  vehicles: { id: string; plateNumber: string; label: string; engineCapacity: number; hasTrailer: boolean }[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [calc, setCalc] = useState<PremiumResult | null>(null);
  const [calcErr, setCalcErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitErr, setSubmitErr] = useState("");

  const { register, watch, setValue, trigger, getValues, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { branchId: defaultBranchId, durationYears: 1, valuationAmount: 0, customRate: undefined, subcategoryId: "", vehicleId: "", notes: "" },
    mode: "onChange",
  });

  const w = watch();
  const subs = subcategories.filter((s) => s.categoryId === w.categoryId);
  const prods = products.filter((p) =>
    p.companyId === w.companyId && p.categoryId === w.categoryId &&
    (!w.subcategoryId || !p.subcategoryId || p.subcategoryId === w.subcategoryId)
  );
  const product = products.find((p) => p.id === w.productId);
  const category = categories.find((c) => c.id === w.categoryId);
  const needsVehicle = !!(product?.isVehicle || category?.isVehicle);
  const customer = customers.find((c) => c.id === w.customerId);
  const vehicle = vehicles.find((v) => v.id === w.vehicleId);

  const stepFields: (keyof FormValues)[][] = useMemo(() => [
    ["companyId", "categoryId", "productId", "branchId"],
    ["customerId"],
    needsVehicle ? ["vehicleId"] : [],
    ["valuationAmount", "durationYears"],
    [], [], [],
  ], [needsVehicle]);

  async function next() {
    const fields = stepFields[step];
    if (fields.length && !(await trigger(fields))) return;
    if (step === 2 && needsVehicle && !w.vehicleId) { setCalcErr("Тээврийн хэрэгсэл сонгоно уу"); return; }
    setCalcErr("");
    if (step === 3) await runCalc();
    setStep((st) => Math.min(st + 1, STEPS.length - 1));
  }

  async function runCalc() {
    setBusy(true); setCalcErr(""); setCalc(null);
    const v = getValues();
    const res = await quoteAction({
      insuranceCompanyId: v.companyId, categoryId: v.categoryId,
      subcategoryId: v.subcategoryId || null, productId: v.productId,
      valuationAmount: Number(v.valuationAmount), durationYears: Number(v.durationYears),
      customRate: v.customRate ? Number(v.customRate) : null,
      engineCapacity: vehicle?.engineCapacity ?? null,
      hasTrailer: vehicle?.hasTrailer ?? false,
    });
    setBusy(false);
    if ("error" in res) { setCalcErr(res.error); return; }
    setCalc(res);
  }

  async function submit(payNow: boolean) {
    if (!calc) { setSubmitErr("Эхлээд тооцоолол хийнэ үү."); return; }
    setBusy(true); setSubmitErr("");
    const v = getValues();
    try {
      const r = await createContract({
        companyId: v.companyId, categoryId: v.categoryId, subcategoryId: v.subcategoryId || null,
        productId: v.productId, branchId: v.branchId, customerId: v.customerId,
        vehicleId: v.vehicleId || null,
        valuationAmount: Number(v.valuationAmount), durationYears: Number(v.durationYears),
        customRate: v.customRate ? Number(v.customRate) : null,
        notes: v.notes || null, payNow,
        meta: vehicle ? { engineCapacity: vehicle.engineCapacity, hasTrailer: vehicle.hasTrailer } : null,
      });
      router.push(`/contracts/${r.id}${payNow ? "?pay=1" : ""}`);
    } catch {
      setBusy(false);
      setSubmitErr("Гэрээ үүсгэхэд алдаа гарлаа.");
    }
  }

  const err = (k: keyof FormValues) => errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]?.message as string}</p>;

  return (
    <div className="max-w-4xl">
      {/* Stepper */}
      <ol className="mb-6 flex flex-wrap items-center gap-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
              i < step ? "bg-brand-600 text-white" : i === step ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-500"
            )}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={cn("text-sm", i === step ? "font-semibold text-ink-900" : "text-ink-400")}>{label}</span>
            {i < STEPS.length - 1 && <span className="h-px w-5 bg-ink-200" />}
          </li>
        ))}
      </ol>

      <Card>
        <CardContent>
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Даатгалын компани *</Label>
                <Select {...register("companyId")}>
                  <option value="">— Сонгох —</option>
                  {companies.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
                {err("companyId")}
              </div>
              <div>
                <Label>Ангилал *</Label>
                <Select {...register("categoryId")} onChange={(e) => { setValue("categoryId", e.target.value); setValue("subcategoryId", ""); setValue("productId", ""); }}>
                  <option value="">— Сонгох —</option>
                  {categories.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
                {err("categoryId")}
              </div>
              <div>
                <Label>Дэд ангилал</Label>
                <Select {...register("subcategoryId")}>
                  <option value="">— Байхгүй —</option>
                  {subs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
              </div>
              <div>
                <Label>Бүтээгдэхүүн *</Label>
                <Select {...register("productId")}>
                  <option value="">— Сонгох —</option>
                  {prods.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
                {err("productId")}
                {w.companyId && w.categoryId && prods.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">Энэ компани/ангилалд бүтээгдэхүүн алга.</p>
                )}
              </div>
              <div>
                <Label>Борлуулсан салбар *</Label>
                <Select {...register("branchId")}>
                  <option value="">— Сонгох —</option>
                  {branches.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
                {err("branchId")}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="max-w-md">
              <Label>Харилцагч *</Label>
              <Select {...register("customerId")}>
                <option value="">— Сонгох —</option>
                {customers.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.registerNumber})</option>)}
              </Select>
              {err("customerId")}
              <p className="mt-2 text-xs text-ink-400">Шинэ харилцагчийг «Харилцагч» цэснээс бүртгэнэ.</p>
            </div>
          )}

          {step === 2 && (
            <div className="max-w-md">
              <Label>Тээврийн хэрэгсэл {needsVehicle ? "*" : "(заавал биш)"}</Label>
              <Select {...register("vehicleId")}>
                <option value="">— Сонгохгүй —</option>
                {vehicles.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </Select>
              {!needsVehicle && <p className="mt-2 text-xs text-ink-400">Энэ бүтээгдэхүүнд тээврийн хэрэгсэл шаардлагагүй.</p>}
              {calcErr && <p className="mt-1 text-xs text-red-600">{calcErr}</p>}
            </div>
          )}

          {step === 3 && (
            <div className="grid max-w-lg gap-4">
              <div>
                <Label>Үнэлгээний дүн (₮)</Label>
                <Input type="number" step="1" {...register("valuationAmount")} />
                {err("valuationAmount")}
              </div>
              <div>
                <Label>Хугацаа *</Label>
                <Select {...register("durationYears")}>
                  {(product?.durations?.length ? product.durations : [1, 2, 3]).map((d) => (
                    <option key={d} value={d}>{d} жил</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Тусгай хувь хэмжээ (%, заавал биш)</Label>
                <Input type="number" step="0.01" {...register("customRate")} placeholder={product ? String(product.premiumRate) : ""} />
                <p className="mt-1 text-xs text-ink-400">Хоосон үлдээвэл бүтээгдэхүүний үндсэн тариф хэрэглэнэ.</p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              {busy && <p className="flex items-center gap-2 text-sm text-ink-500"><Loader2 className="h-4 w-4 animate-spin" /> Тооцоолж байна…</p>}
              {calcErr && <p className="text-sm text-red-600">{calcErr}</p>}
              {calc && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-2 text-sm">
                    <h3 className="font-display text-base font-semibold">Тооцооллын задаргаа</h3>
                    {calc.breakdown.map((b, i) => (
                      <div key={i} className="flex justify-between border-b border-ink-50 py-1">
                        <span className="text-ink-500">{b.label}</span>
                        <span className="tabular-nums">{money(Math.round(b.value))}</span>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl bg-ink-50 p-4 text-sm">
                    <div className="flex justify-between py-1"><span>Даатгалын хураамж</span><b className="tabular-nums">{money(calc.premiumAmount)}</b></div>
                    <div className="flex justify-between py-1"><span>Платформын шимтгэл</span><b className="tabular-nums">{money(calc.platformFee)}</b></div>
                    <div className="flex justify-between py-1 text-ink-500"><span>Брокерын шимтгэл (мэдээлэл)</span><span className="tabular-nums">{money(calc.brokerCommission)}</span></div>
                    <div className="mt-2 flex justify-between border-t border-ink-200 pt-2 text-base"><span className="font-semibold">Нийт төлбөр</span><b className="tabular-nums text-brand-700">{money(calc.totalPayment)}</b></div>
                  </div>
                </div>
              )}
              <Button type="button" variant="outline" onClick={runCalc} disabled={busy} className="mt-4">
                <Calculator className="h-4 w-4" /> Дахин тооцоолох
              </Button>
            </div>
          )}

          {step === 5 && (
            <div className="max-w-lg">
              <Label>Тэмдэглэл</Label>
              <Textarea rows={4} {...register("notes")} placeholder="Нэмэлт мэдээлэл…" />
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="grid gap-2 rounded-xl bg-ink-50 p-4 text-sm sm:grid-cols-2">
                <div><span className="text-ink-400">Компани:</span> {companies.find((c) => c.id === w.companyId)?.name}</div>
                <div><span className="text-ink-400">Бүтээгдэхүүн:</span> {product?.name}</div>
                <div><span className="text-ink-400">Харилцагч:</span> {customer?.name} ({customer?.registerNumber})</div>
                <div><span className="text-ink-400">Тээвэр:</span> {vehicle?.plateNumber ?? "—"}</div>
                <div><span className="text-ink-400">Хугацаа:</span> {w.durationYears} жил</div>
                <div><span className="text-ink-400">Нийт төлбөр:</span> <b className="text-brand-700">{calc ? money(calc.totalPayment) : "—"}</b></div>
              </div>
              {submitErr && <p className="text-sm text-red-600">{submitErr}</p>}
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => submit(false)} disabled={busy}>
                  Ноорог болгож хадгалах
                </Button>
                <Button type="button" onClick={() => submit(true)} disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Төлбөр рүү шилжих
                </Button>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-between border-t border-ink-100 pt-4">
            <Button type="button" variant="ghost" onClick={() => setStep((st) => Math.max(0, st - 1))} disabled={step === 0}>
              <ChevronLeft className="h-4 w-4" /> Буцах
            </Button>
            {step < STEPS.length - 1 && (
              <Button type="button" onClick={next} disabled={busy}>
                Үргэлжлүүлэх <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
