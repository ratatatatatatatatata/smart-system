import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = "border-l-brand-500",
}: {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  accent?: string;
}) {
  return (
    <Card className={cn("border-l-4 p-4", accent)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-ink-700/80">{label}</p>
          <p className="mt-1 truncate font-display text-xl font-bold text-ink-900">{value}</p>
          {sub && <p className="mt-0.5 text-[11px] text-ink-700/60">{sub}</p>}
        </div>
        <div className="rounded-lg bg-ink-50 p-2 text-ink-700">
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </Card>
  );
}
