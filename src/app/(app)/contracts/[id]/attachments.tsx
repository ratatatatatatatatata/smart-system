"use client";

import { useActionState } from "react";
import { Paperclip, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addAttachment, deleteAttachment } from "../actions";

export function Attachments({ contractId, attachments }: { contractId: string; attachments: { id: string; fileName: string; createdAt: string }[] }) {
  const [state, formAction, pending] = useActionState(addAttachment, {});
  return (
    <Card id="attachments">
      <CardHeader><CardTitle>Хавсралт (mock)</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {attachments.length === 0 ? (
          <p className="text-sm text-ink-400">Хавсралт алга.</p>
        ) : (
          <ul className="space-y-1">
            {attachments.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded-lg bg-ink-50 px-3 py-2 text-sm">
                <span className="flex items-center gap-2"><Paperclip className="h-4 w-4 text-ink-400" /> {a.fileName}</span>
                <form action={deleteAttachment}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" className="rounded p-1 text-ink-400 hover:bg-red-50 hover:text-red-600" title="Устгах"><Trash2 className="h-4 w-4" /></button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <form action={formAction} className="flex gap-2">
          <Input name="fileName" placeholder="Жишээ: gerees-huulbar.pdf" required />
          <input type="hidden" name="contractId" value={contractId} />
          <Button type="submit" variant="outline" disabled={pending}>Нэмэх</Button>
        </form>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        <p className="text-xs text-ink-400">MVP-д файлын мета мэдээллийг л хадгална. Бодит хувилбарт S3 төрлийн storage холбоно.</p>
      </CardContent>
    </Card>
  );
}
