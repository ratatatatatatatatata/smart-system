"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const ROLES = [
  ["SUPER_ADMIN", "Супер админ"], ["BROKER_ADMIN", "Брокер админ"], ["BRANCH_MANAGER", "Салбарын менежер"],
  ["AGENT", "Агент"], ["FINANCE", "Санхүү"], ["INSURER_VIEWER", "Даатгалын компани"],
];

export function UserForm({
  action, branches, insurers, defaults, isNew,
}: {
  action: (prev: { error?: string }, fd: FormData) => Promise<{ error?: string }>;
  branches: { id: string; name: string }[];
  insurers: { id: string; name: string }[];
  defaults?: { name?: string; email?: string; phone?: string; role?: string; branchId?: string; insurerId?: string; isActive?: boolean };
  isNew?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [role, setRole] = useState(defaults?.role ?? "AGENT");
  return (
    <form action={formAction} className="grid max-w-2xl gap-4 md:grid-cols-2">
      <div><Label>Нэр *</Label><Input name="name" defaultValue={defaults?.name} required /></div>
      <div><Label>Имэйл *</Label><Input name="email" type="email" defaultValue={defaults?.email} required /></div>
      <div><Label>Утас</Label><Input name="phone" defaultValue={defaults?.phone} /></div>
      <div>
        <Label>Эрх (роль) *</Label>
        <Select name="role" value={role} onChange={(e) => setRole(e.target.value)}>
          {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
      </div>
      <div>
        <Label>Салбар</Label>
        <Select name="branchId" defaultValue={defaults?.branchId ?? ""}>
          <option value="">— Сонгох —</option>
          {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
      </div>
      {role === "INSURER_VIEWER" && (
        <div>
          <Label>Даатгалын компани</Label>
          <Select name="insurerId" defaultValue={defaults?.insurerId ?? ""}>
            <option value="">— Сонгох —</option>
            {insurers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm text-ink-800">
        <input type="checkbox" name="isActive" defaultChecked={defaults?.isActive ?? true} className="h-4 w-4 accent-brand-600" />
        Идэвхтэй
      </label>
      {isNew && <p className="text-xs text-ink-700/70 md:col-span-2">Шинэ хэрэглэгчийн анхны нууц үг: <code className="rounded bg-ink-100 px-1">Demo1234</code></p>}
      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2">{state.error}</p>}
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button>
      </div>
    </form>
  );
}
