"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MoreHorizontal, Pencil, Ban, Trash2, Paperclip, RotateCcw } from "lucide-react";
import { cancelContract, deleteContract } from "./actions";

export function RowActions({ id, status, canDelete, canCancel }: { id: string; status: string; canDelete: boolean; canCancel: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const item = "flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-ink-50";

  return (
    <div ref={ref} className="relative inline-block">
      <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100" title="Бусад үйлдэл">
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute left-0 z-20 mt-1 w-48 rounded-lg border border-ink-100 bg-white py-1 shadow-card">
          {status === "DRAFT" && (
            <Link href={`/contracts/${id}?edit=1`} className={item}><Pencil className="h-4 w-4" /> Засах</Link>
          )}
          <Link href={`/contracts/${id}#attachments`} className={item}><Paperclip className="h-4 w-4" /> Хавсралт</Link>
          <Link href={`/contracts/${id}#refund`} className={item}><RotateCcw className="h-4 w-4" /> Буцаалт хүсэх</Link>
          {canCancel && !["CANCELLED", "REFUNDED"].includes(status) && (
            <form action={cancelContract} onSubmit={(e) => { if (!confirm("Гэрээг цуцлах уу?")) e.preventDefault(); }}>
              <input type="hidden" name="id" value={id} />
              <button type="submit" className={`${item} text-amber-700`}><Ban className="h-4 w-4" /> Цуцлах</button>
            </form>
          )}
          {canDelete && (
            <form action={deleteContract} onSubmit={(e) => { if (!confirm("Гэрээг бүрмөсөн устгах уу? Энэ үйлдлийг буцаах боломжгүй.")) e.preventDefault(); }}>
              <input type="hidden" name="id" value={id} />
              <button type="submit" className={`${item} text-red-600`}><Trash2 className="h-4 w-4" /> Устгах</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
