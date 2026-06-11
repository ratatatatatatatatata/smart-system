"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type CompanyValues = {
  name: string; logoUrl: string; contactPerson: string; phone: string; email: string;
  commissionPct: number; isActive: boolean; apiConnected: boolean;
};

export function CompanyForm({
  action,
  defaults,
}: {
  action: (prev: { error?: string }, fd: FormData) => Promise<{ error?: string }>;
  defaults?: Partial<CompanyValues>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="grid max-w-2xl gap-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <Label htmlFor="name">Компанийн нэр *</Label>
        <Input id="name" name="name" defaultValue={defaults?.name} required />
      </div>
      <div>
        <Label htmlFor="contactPerson">Холбоо барих хүн</Label>
        <Input id="contactPerson" name="contactPerson" defaultValue={defaults?.contactPerson} />
      </div>
      <div>
        <Label htmlFor="phone">Утас</Label>
        <Input id="phone" name="phone" defaultValue={defaults?.phone} />
      </div>
      <div>
        <Label htmlFor="email">Имэйл</Label>
        <Input id="email" name="email" type="email" defaultValue={defaults?.email} />
      </div>
      <div>
        <Label htmlFor="commissionPct">Шимтгэлийн хувь (%)</Label>
        <Input id="commissionPct" name="commissionPct" type="number" step="0.1" defaultValue={defaults?.commissionPct ?? 10} />
      </div>
      <div className="md:col-span-2">
        <Label htmlFor="logoUrl">Лого URL (заавал биш)</Label>
        <Input id="logoUrl" name="logoUrl" defaultValue={defaults?.logoUrl} placeholder="https://…" />
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-800">
        <input type="checkbox" name="isActive" defaultChecked={defaults?.isActive ?? true} className="h-4 w-4 accent-brand-600" />
        Идэвхтэй
      </label>
      <label className="flex items-center gap-2 text-sm text-ink-800">
        <input type="checkbox" name="apiConnected" defaultChecked={defaults?.apiConnected ?? false} className="h-4 w-4 accent-brand-600" />
        API холболттой
      </label>
      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2">{state.error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button>
      </div>
    </form>
  );
}
