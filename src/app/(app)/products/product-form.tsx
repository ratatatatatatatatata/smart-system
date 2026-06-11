"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

const PRICING_LABELS: Record<string, string> = {
  FIXED: "Тогтмол хураамж",
  PERCENT_OF_VALUATION: "Үнэлгээний хувиар",
  DURATION_BASED: "Хугацаанаас хамаарсан",
  VEHICLE_BASED: "Тээврийн хэрэгслээс хамаарсан",
};

type P = {
  name?: string; companyId?: string; categoryId?: string; subcategoryId?: string | null;
  pricingType?: string; basePremium?: number; premiumRate?: number;
  minPremium?: number; maxPremium?: number; durations?: number[];
  isVehicle?: boolean; description?: string | null;
};

export function ProductForm({
  action, product, companies, categories, subcategories,
}: {
  action: (prev: { error?: string }, fd: FormData) => Promise<{ error?: string }>;
  product?: P;
  companies: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  subcategories: { id: string; name: string; categoryId: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [pricingType, setPricingType] = useState(product?.pricingType ?? "FIXED");
  const subs = subcategories.filter((sc) => sc.categoryId === categoryId);

  return (
    <Card className="max-w-3xl">
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Бүтээгдэхүүний нэр *</Label>
              <Input name="name" defaultValue={product?.name ?? ""} required />
            </div>
            <div>
              <Label>Даатгалын компани *</Label>
              <Select name="companyId" defaultValue={product?.companyId ?? ""} required>
                <option value="">— Сонгох —</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Ангилал *</Label>
              <Select name="categoryId" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                <option value="">— Сонгох —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Дэд ангилал</Label>
              <Select name="subcategoryId" defaultValue={product?.subcategoryId ?? ""}>
                <option value="">— Байхгүй —</option>
                {subs.map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Үнэ тооцох төрөл *</Label>
              <Select name="pricingType" value={pricingType} onChange={(e) => setPricingType(e.target.value)} required>
                {Object.entries(PRICING_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </div>
            {(pricingType === "FIXED" || pricingType === "DURATION_BASED" || pricingType === "VEHICLE_BASED") && (
              <div>
                <Label>Суурь хураамж (₮)</Label>
                <Input name="basePremium" type="number" step="1" defaultValue={product?.basePremium ?? 0} />
              </div>
            )}
            {(pricingType === "PERCENT_OF_VALUATION") && (
              <div>
                <Label>Хувь хэмжээ (%)</Label>
                <Input name="premiumRate" type="number" step="0.01" defaultValue={product?.premiumRate ?? 0} />
                <p className="mt-1 text-xs text-ink-400">Жишээ: 0.5 → үнэлгээний 0.5%</p>
              </div>
            )}
            <div>
              <Label>Доод хураамж (₮)</Label>
              <Input name="minPremium" type="number" step="1" defaultValue={product?.minPremium ?? 0} />
            </div>
            <div>
              <Label>Дээд хураамж (₮, 0 = хязгааргүй)</Label>
              <Input name="maxPremium" type="number" step="1" defaultValue={product?.maxPremium ?? 0} />
            </div>
            <div>
              <Label>Хугацааны сонголт (жил, таслалаар)</Label>
              <Input name="durations" defaultValue={(product?.durations ?? [1]).join(",")} placeholder="1,2,3" />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isVehicle" defaultChecked={!!product?.isVehicle} className="h-4 w-4 accent-brand-600" />
                Тээврийн хэрэгслийн бүтээгдэхүүн
              </label>
            </div>
            <div className="sm:col-span-2">
              <Label>Тайлбар</Label>
              <Textarea name="description" defaultValue={product?.description ?? ""} rows={3} />
            </div>
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
