"use client";

import { useState } from "react";
import { QrCode, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { money } from "@/lib/format";

export function QpayModal({
  invoiceNumber, amount, qrText, paymentId, markPaidAction, autoOpen,
}: {
  invoiceNumber: string; amount: number; qrText: string; paymentId: string;
  markPaidAction: (fd: FormData) => Promise<void>;
  autoOpen?: boolean;
}) {
  const [open, setOpen] = useState(!!autoOpen);
  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
        <QrCode className="h-4 w-4" /> QPay QR
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="QPay төлбөр (Mock)">
        <div className="space-y-4">
          <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-xl border-2 border-dashed border-ink-200 bg-ink-50">
            <div className="text-center">
              <QrCode className="mx-auto h-16 w-16 text-ink-300" />
              <p className="mt-2 text-xs text-ink-400">Mock QR код</p>
            </div>
          </div>
          <div className="rounded-lg bg-ink-50 p-3 text-sm">
            <div className="flex justify-between"><span className="text-ink-400">Нэхэмжлэх</span><code className="text-xs">{invoiceNumber}</code></div>
            <div className="mt-1 flex justify-between"><span className="text-ink-400">Дүн</span><b className="tabular-nums">{money(amount)}</b></div>
          </div>
          <p className="break-all rounded bg-ink-900 p-2 font-mono text-[10px] text-ink-300">{qrText}</p>
          <form action={markPaidAction}>
            <input type="hidden" name="paymentId" value={paymentId} />
            <Button type="submit" className="w-full">
              <CheckCircle2 className="h-4 w-4" /> Төлсөн гэж тэмдэглэх (демо)
            </Button>
          </form>
          <p className="text-center text-xs text-ink-400">Демо горимд төлбөрийг гараар баталгаажуулна. Бодит QPay интеграцид энэ товч автоматаар солигдоно.</p>
        </div>
      </Dialog>
    </>
  );
}
