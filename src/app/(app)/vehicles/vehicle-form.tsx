"use client";

import { useActionState, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

type V = {
  plateNumber?: string; ownerRegister?: string | null; customerId?: string | null;
  brand?: string; model?: string; year?: number; engineCapacity?: number | null;
  vin?: string | null; color?: string | null;
  hasTrailer?: boolean; inspectionPassed?: boolean; taxPaid?: boolean; hasFines?: boolean;
};

export function VehicleForm({
  action, vehicle, customers,
}: {
  action: (prev: { error?: string }, fd: FormData) => Promise<{ error?: string }>;
  vehicle?: V;
  customers: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [lookup, setLookup] = useState<V>({});
  const [plate, setPlate] = useState(vehicle?.plateNumber ?? "");
  const [msg, setMsg] = useState("");

  async function doLookup() {
    setMsg("");
    const res = await fetch(`/api/mock/vehicle?plate=${encodeURIComponent(plate)}`);
    const data = await res.json();
    if (!res.ok) { setMsg(data.error ?? "Олдсонгүй"); return; }
    setLookup(data);
    setMsg("Мэдээлэл татагдлаа (mock)");
  }

  const v = { ...vehicle, ...lookup };

  return (
    <Card className="max-w-3xl">
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Улсын дугаар *</Label>
              <div className="flex gap-2">
                <Input name="plateNumber" required value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} placeholder="1234УБА" />
                <Button type="button" variant="outline" onClick={doLookup}><Search className="h-4 w-4" /> Лавлах</Button>
              </div>
              {msg && <p className="mt-1 text-xs text-ink-500">{msg}</p>}
            </div>
            <div>
              <Label>Эзэмшигчийн регистр</Label>
              <Input name="ownerRegister" key={`or-${v.ownerRegister}`} defaultValue={v.ownerRegister ?? ""} />
            </div>
            <div>
              <Label>Харилцагч</Label>
              <Select name="customerId" defaultValue={vehicle?.customerId ?? ""}>
                <option value="">— Холбохгүй —</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Үйлдвэрлэгч *</Label>
              <Input name="brand" key={`b-${v.brand}`} defaultValue={v.brand ?? ""} required />
            </div>
            <div>
              <Label>Загвар *</Label>
              <Input name="model" key={`m-${v.model}`} defaultValue={v.model ?? ""} required />
            </div>
            <div>
              <Label>Үйлдвэрлэсэн он *</Label>
              <Input name="year" type="number" key={`y-${v.year}`} defaultValue={v.year ?? 2020} required />
            </div>
            <div>
              <Label>Мотор багтаамж (cc)</Label>
              <Input name="engineCapacity" type="number" key={`e-${v.engineCapacity}`} defaultValue={v.engineCapacity ?? ""} />
            </div>
            <div>
              <Label>Арлын дугаар (VIN)</Label>
              <Input name="vin" key={`vin-${v.vin}`} defaultValue={v.vin ?? ""} />
            </div>
            <div>
              <Label>Өнгө</Label>
              <Input name="color" key={`c-${v.color}`} defaultValue={v.color ?? ""} />
            </div>
          </div>
          <div className="flex flex-wrap gap-5 rounded-lg bg-ink-50 p-3 text-sm">
            {([
              ["hasTrailer", "Чиргүүлтэй", v.hasTrailer],
              ["inspectionPassed", "Оношлогоо тэнцсэн", v.inspectionPassed],
              ["taxPaid", "Татвар төлсөн", v.taxPaid],
              ["hasFines", "Торгуультай", v.hasFines],
            ] as const).map(([name, label, checked]) => (
              <label key={`${name}-${String(checked)}`} className="flex items-center gap-2">
                <input type="checkbox" name={name} defaultChecked={!!checked} className="h-4 w-4 accent-brand-600" />
                {label}
              </label>
            ))}
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
