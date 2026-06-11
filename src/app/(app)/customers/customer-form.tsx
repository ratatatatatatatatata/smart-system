"use client";

import { useActionState, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function CustomerForm({
  action, defaults,
}: {
  action: (prev: { error?: string }, fd: FormData) => Promise<{ error?: string }>;
  defaults?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [register, setRegister] = useState(defaults?.registerNumber ?? "");
  const [firstName, setFirstName] = useState(defaults?.firstName ?? "");
  const [lastName, setLastName] = useState(defaults?.lastName ?? "");
  const [phone, setPhone] = useState(defaults?.phone ?? "");
  const [address, setAddress] = useState(defaults?.address ?? "");
  const [looking, setLooking] = useState(false);
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);

  async function lookup() {
    setLooking(true);
    setLookupMsg(null);
    try {
      const res = await fetch(`/api/mock/citizen?register=${encodeURIComponent(register)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupMsg(data.error ?? "Хайлт амжилтгүй боллоо.");
      } else {
        setFirstName(data.firstName);
        setLastName(data.lastName);
        setPhone(data.phone);
        setAddress(data.address);
        setLookupMsg("ХУР лавлагаанаас мэдээлэл татлаа (демо).");
      }
    } catch {
      setLookupMsg("Сүлжээний алдаа гарлаа.");
    } finally {
      setLooking(false);
    }
  }

  return (
    <form action={formAction} className="grid max-w-2xl gap-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <Label>Регистрийн дугаар *</Label>
        <div className="flex gap-2">
          <Input name="registerNumber" value={register} onChange={(e) => setRegister(e.target.value)} placeholder="УБ95112233" required className="uppercase" />
          <Button type="button" variant="outline" onClick={lookup} disabled={looking} title="ХУР лавлагаа (демо)">
            <Search className="h-4 w-4" /> {looking ? "Хайж байна…" : "Лавлах"}
          </Button>
        </div>
        {lookupMsg && <p className="mt-1 text-xs text-ink-700/70">{lookupMsg}</p>}
      </div>
      <div><Label>Овог *</Label><Input name="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required /></div>
      <div><Label>Нэр *</Label><Input name="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required /></div>
      <div><Label>Утас</Label><Input name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      <div><Label>Имэйл</Label><Input name="email" type="email" defaultValue={defaults?.email} /></div>
      <div className="md:col-span-2"><Label>Хаяг</Label><Input name="address" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
      <div>
        <Label>Төрөл</Label>
        <Select name="type" defaultValue={defaults?.type ?? "INDIVIDUAL"}>
          <option value="INDIVIDUAL">Иргэн</option>
          <option value="COMPANY">Байгууллага</option>
        </Select>
      </div>
      <div className="md:col-span-2"><Label>Тэмдэглэл</Label><Textarea name="notes" defaultValue={defaults?.notes} /></div>
      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2">{state.error}</p>}
      <div className="md:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button></div>
    </form>
  );
}
