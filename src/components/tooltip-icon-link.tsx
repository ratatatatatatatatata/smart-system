import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function IconLink({
  href, title, label, icon: Icon, danger, newTab, children,
}: {
  href: string; title?: string; label?: string; icon?: LucideIcon;
  danger?: boolean; newTab?: boolean; children?: ReactNode;
}) {
  return (
    <Link
      href={href}
      title={title ?? label}
      target={newTab ? "_blank" : undefined}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100",
        danger && "text-red-600 hover:bg-red-50"
      )}
    >
      {Icon ? <Icon className="h-4 w-4" /> : children}
    </Link>
  );
}
