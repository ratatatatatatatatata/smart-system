"use client";

import { useState } from "react";
import { Menu, LogOut } from "lucide-react";
import type { Role } from "@prisma/client";
import { Sidebar } from "./sidebar";

type Nav = { group: string; items: { href: string; label: string; icon: string; roles: Role[] }[] }[];

export function AppShell({
  nav,
  user,
  roleLabel,
  logout,
  children,
}: {
  nav: Nav;
  user: { name: string; email: string };
  roleLabel: string;
  logout: () => Promise<void>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen">
      <Sidebar nav={nav} open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-ink-100 bg-white/90 px-4 backdrop-blur">
          <button className="rounded-md p-1.5 text-ink-700 hover:bg-ink-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Цэс нээх">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex flex-1 items-center justify-end gap-3">
            <div className="text-right">
              <p className="text-sm font-medium leading-tight text-ink-900">{user.name}</p>
              <p className="text-[11px] leading-tight text-ink-700/60">{roleLabel}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <form action={logout}>
              <button title="Гарах" className="rounded-md p-1.5 text-ink-700 hover:bg-ink-100" type="submit">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
