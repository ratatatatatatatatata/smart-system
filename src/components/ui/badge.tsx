import * as React from "react";
import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  gray: "bg-ink-100 text-ink-800",
  green: "bg-brand-100 text-brand-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  blue: "bg-sky-100 text-sky-800",
  purple: "bg-violet-100 text-violet-800",
};

export function Badge({ tone = "gray", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: string }) {
  return (
    <span
      className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium", tones[tone] ?? tones.gray, className)}
      {...props}
    />
  );
}
