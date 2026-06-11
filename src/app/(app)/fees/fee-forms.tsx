"use client";

import { useActionState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { saveFeeRule, saveCommissionRule } from "./actions";

export function FeeForms({ products }: { products: { id: string; name: string }[] }) {
  const [feeState, feeAction, feePending] = useActionState(saveFeeRule, {});
  const [comState, comAction, comPending] = useActionState(saveCommissionRule, {});
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Шинэ шимтгэлийн дүрэм</CardTitle></CardHeader>
        <CardContent>
          <form action={feeAction} className="space-y-3">
            <div><Label>Нэр</Label><Input name="name" required /></div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Төрөл</Label>
                <Select name="feeType"><option value="PERCENT">Хувь (%)</option><option value="FIXED">Тогтмол (₮)</option></Select>
              </div>
              <div><Label>Утга</Label><Input name="value" type="number" step="0.01" required /></div>
            </div>
            <div>
              <Label>Бүтээгдэхүүн (хоосон = глобал)</Label>
              <Select name="productId"><option value="">— Глобал —</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
            </div>
            {feeState?.error && <p className="text-sm text-red-600">{feeState.error}</p>}
            <Button type="submit" disabled={feePending}>Нэмэх</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Шинэ комиссын дүрэм</CardTitle></CardHeader>
        <CardContent>
          <form action={comAction} className="space-y-3">
            <div><Label>Нэр</Label><Input name="name" required /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><Label>Брокер %</Label><Input name="brokerPct" type="number" step="0.1" defaultValue={10} /></div>
              <div><Label>Агент %</Label><Input name="agentPct" type="number" step="0.1" defaultValue={3} /></div>
              <div><Label>Даатгагч %</Label><Input name="insurerPct" type="number" step="0.1" defaultValue={12} /></div>
            </div>
            <div>
              <Label>Бүтээгдэхүүн (хоосон = глобал)</Label>
              <Select name="productId"><option value="">— Глобал —</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
            </div>
            {comState?.error && <p className="text-sm text-red-600">{comState.error}</p>}
            <Button type="submit" disabled={comPending}>Нэмэх</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
