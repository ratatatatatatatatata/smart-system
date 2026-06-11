import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({
  page, totalPages, total, pageSize, makeHref,
}: {
  page: number; totalPages?: number; total?: number; pageSize?: number; makeHref: (p: number) => string;
}) {
  const tp = totalPages ?? Math.max(1, Math.ceil((total ?? 0) / (pageSize ?? 1)));
  if (tp <= 1) return null;
  const pages: number[] = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(tp, page + 2); p++) pages.push(p);
  return (
    <div className="flex items-center justify-end gap-1 border-t border-ink-100 px-4 py-3 text-sm">
      <Link href={makeHref(Math.max(1, page - 1))} className="rounded-md px-2 py-1 text-ink-700 hover:bg-ink-100">
        Өмнөх
      </Link>
      {pages.map((p) => (
        <Link
          key={p}
          href={makeHref(p)}
          className={cn("rounded-md px-2.5 py-1", p === page ? "bg-brand-600 text-white" : "text-ink-700 hover:bg-ink-100")}
        >
          {p}
        </Link>
      ))}
      <Link href={makeHref(Math.min(tp, page + 1))} className="rounded-md px-2 py-1 text-ink-700 hover:bg-ink-100">
        Дараах
      </Link>
    </div>
  );
}
