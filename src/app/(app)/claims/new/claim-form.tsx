"use client";

import { useActionState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { createClaim } from "../actions";

export function ClaimForm({ contracts }: { contracts: { id: string; label: string }[] }) {
  const [state, formAction, pending] = useActionState(createClaim, {});
  return (
    <Card className="max-w-xl">
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div>
            <Label>Гэрээ *</Label>
            <Select name="contractId" required>
              <option value="">— Сонгох —</option>
              {contracts.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Select>
          </div>
          <div>
            <Label>Хохирлын төрөл *</Label>
            <Input name="claimType" placeholder="Жишээ: Зам тээврийн осол" required />
          </div>
          <div>
            <Label>Нэхэмжилсэн дүн (₮) *</Label>
            <Input name="amount" type="number" step="1" required />
          </div>
          <div>
            <Label>Тайлбар</Label>
            <Textarea name="description" rows={3} />
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <Button type="submit" disabled={pending}>{pending ? "Илгээж байна…" : "Илгээх"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
