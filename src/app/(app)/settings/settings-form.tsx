"use client";

import { useActionState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { saveSettings } from "./actions";

type J = Record<string, unknown>;
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const num = (v: unknown, d = 0) => (typeof v === "number" ? v : d);
const bool = (v: unknown, d = false) => (typeof v === "boolean" ? v : d);

export function SettingsForm({ companyProfile, numbering, notifications, payment, report }: {
  companyProfile: J; numbering: J; notifications: J; payment: J; report: J;
}) {
  const [state, formAction, pending] = useActionState(saveSettings, {});
  return (
    <form action={formAction} className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Байгууллагын мэдээлэл</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div><Label>Нэр</Label><Input name="company_name" defaultValue={str(companyProfile.name, "Smart Brokers LLC")} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Утас</Label><Input name="company_phone" defaultValue={str(companyProfile.phone)} /></div>
            <div><Label>Имэйл</Label><Input name="company_email" defaultValue={str(companyProfile.email)} /></div>
          </div>
          <div><Label>Хаяг</Label><Input name="company_address" defaultValue={str(companyProfile.address)} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Гэрээний дугаарлалт</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Угтвар</Label><Input name="number_prefix" defaultValue={str(numbering.prefix, "SB")} /></div>
            <div><Label>Сүүлийн дараалал</Label><Input name="number_seq" type="number" defaultValue={num(numbering.seq)} /></div>
          </div>
          <p className="text-xs text-ink-400">Жишээ: SB-{new Date().getFullYear()}-000124. Дарааллыг өөрчлөхөд болгоомжтой хандана уу.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Мэдэгдэл</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div><Label>Гэрээ дуусахаас өмнө сануулах (хоног)</Label><Input name="expiry_days" type="number" defaultValue={num(notifications.expiryReminderDays, 14)} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="notify_email" defaultChecked={bool(notifications.sendEmail, true)} className="h-4 w-4 accent-brand-600" /> Имэйл мэдэгдэл (демо)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="notify_sms" defaultChecked={bool(notifications.sendSms)} className="h-4 w-4 accent-brand-600" /> SMS мэдэгдэл (демо)</label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Төлбөр ба тайлан</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="auto_activate" defaultChecked={bool(payment.autoActivateOnPaid, true)} className="h-4 w-4 accent-brand-600" /> Төлбөр төлөгдөхөд гэрээг автоматаар идэвхжүүлэх</label>
          <div>
            <Label>Тайлангийн анхдагч хугацаа</Label>
            <Select name="report_range" defaultValue={str(report.defaultRange, "month")}>
              <option value="week">7 хоног</option><option value="month">Сар</option><option value="quarter">Улирал</option><option value="year">Жил</option>
            </Select>
          </div>
          <p className="text-xs text-ink-400">Төлбөрийн суваг: QPay (mock). Бодит интеграцийг сервер талд солино.</p>
        </CardContent>
      </Card>

      <div className="lg:col-span-2">
        {state.error && <p className="mb-2 text-sm text-red-600">{state.error}</p>}
        {state.ok && <p className="mb-2 text-sm text-brand-700">Тохиргоо хадгалагдлаа.</p>}
        <Button type="submit" disabled={pending}>{pending ? "Хадгалж байна…" : "Хадгалах"}</Button>
      </div>
    </form>
  );
}
