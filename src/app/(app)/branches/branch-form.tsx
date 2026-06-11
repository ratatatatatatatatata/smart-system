"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function BranchForm({
  action,
  managers,
  defaults,
}: {
  action: (prev: { error?: string }, fd: FormData) => Promise<{ error?: string }>;
  managers: { id: string; name: string }[];
  defaults?: { name?: string; address?: string; phone?: string; managerId?: string; salesTarget?: number; isActive?: boolean };
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="grid max-w-2xl gap-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <Label>Салбарын нэр *</Label>
        <Input name="name" defaultValue={defaults?.name} required />
      </div>
      <div className="md:col-span-2">
        <Label>Хаяг</Label>
        <Input name="address" defaultValue={defaults?.address} />
      </div>
      <div>
        <Label>Утас</Label>
        <Input name="phone" defaultValue={defaults?.phone} />
      </div>
      <div>
        <Label>Менежер</Label>
        <Select name="managerId" defaultValue={defaults?.managerId ?? ""}>
          <option value="">— Сонгох —</option>
          {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </Select>
      </div>
      <div>
        <Label>Сарын борлуулалтын төлөвлөгөө (₮)</Label>
        <Input name="salesTarget" type="number" defaultValue={defaults?.salesTarget ?? 0} />
      </div>
      <label className="flex items-end gap-2 pb-2 text-sm text-ink-800">
        <input type="checkbox" name="isActive" defaultChecked={defaults?.isActive ?? true} className="h-4 w-4 accent-brand-600" />
        Идэвхтэй
      </label>
      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2">{state.error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button>
      </div>
    </form>
  );
}
