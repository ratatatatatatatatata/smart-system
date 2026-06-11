const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** 20482632 -> "20,482,632 ₮" */
export function money(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return "0 ₮";
  const n = typeof value === "string" ? Number(value) : Number(value);
  if (!isFinite(n)) return "0 ₮";
  return `${nf.format(Math.round(n))} ₮`;
}

export function num(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return nf.format(isFinite(n) ? Math.round(n) : 0);
}

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fmtDateTime(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${fmtDate(date)} ${hh}:${mm}`;
}
