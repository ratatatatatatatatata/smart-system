"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Icons from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";

type Nav = { group: string; items: { href: string; label: string; icon: string; roles: Role[] }[] }[];

export function Sidebar({ nav, open, onClose }: { nav: Nav; open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink-950/40 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-ink-900 text-ink-100 transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center gap-2.5 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 font-display text-sm font-bold text-white">
            SB
          </div>
          <span className="font-display text-[15px] font-semibold tracking-tight text-white">Smart Brokers</span>
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-6 pt-2">
          {nav.map((g) => (
            <div key={g.group}>
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-200/50">{g.group}</p>
              <ul className="space-y-0.5">
                {g.items.map((item) => {
                  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[item.icon] ?? Icons.Circle;
                  const active = item.href === "/contracts" ? pathname === "/contracts" : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                          active ? "bg-brand-600/90 text-white" : "text-ink-100/80 hover:bg-ink-800 hover:text-white"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
