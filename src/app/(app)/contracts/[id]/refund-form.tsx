"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { requestRefund } from "../actions";

export function RefundForm({ contractId, maxAmount }: { contractId: string; maxAmount: number }) {
  const [state, formAction, pending] = useActionState(requestRefund, {});
  return (
    <form action={formAction} className="grid gap-3 rounded-lg border border-ink-100 p-4 sm:grid-cols-2">
      <input type="hidden" name="contractId" value={contractId} />
      <div>
        <Label>Буцаалтын дүн (₮, дээд тал нь {maxAmount.toLocaleString("en-US")})</Label>
        <Input name="amount" type="number" step="1" max={maxAmount} required />
      </div>
      <div className="sm:col-span-2">
        <Label>Шалтгаан</Label>
        <Textarea name="reason" rows={2} required placeholder="Буцаалтын шалтгаан…" />
      </div>
      {state.error && <p className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
      <div><Button type="submit" variant="outline" disabled={pending}>{pending ? "Илгээж байна…" : "Буцаалтын хүсэлт илгээх"}</Button></div>
    </form>
  );
}
