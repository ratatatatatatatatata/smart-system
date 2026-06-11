"use client";

import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import { loginAction, type LoginState } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO_USERS = [
  ["Супер админ", "admin@smartbrokers.mn"],
  ["Брокер админ", "broker@smartbrokers.mn"],
  ["Салбарын менежер", "manager@smartbrokers.mn"],
  ["Агент", "agent1@smartbrokers.mn"],
  ["Санхүү", "finance@smartbrokers.mn"],
  ["Даатгалын компани", "insurer@smartbrokers.mn"],
];

export default function LoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[44%] flex-col justify-between bg-ink-900 p-10 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 font-display font-bold">SB</div>
          <span className="font-display text-lg font-semibold tracking-tight">Smart Brokers</span>
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight">
            Даатгалын брокерын
            <br />
            нэгдсэн удирдлагын систем
          </h1>
          <p className="mt-3 max-w-md text-sm text-ink-200">
            Гэрээ, төлбөр, буцаалт, нөхөн төлбөр, шимтгэлийн тооцоог нэг дороос — салбар, агент бүрийн гүйцэтгэлтэй хамт.
          </p>
        </div>
        <p className="text-xs text-ink-200/60">© {new Date().getFullYear()} Smart Brokers LLC — демо орчин</p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">SB</div>
            <span className="font-display text-lg font-semibold">Smart Brokers</span>
          </div>
          <h2 className="font-display text-xl font-bold text-ink-900">Нэвтрэх</h2>
          <p className="mt-1 text-sm text-ink-700/70">Системд бүртгэлтэй имэйл хаягаараа нэвтэрнэ үү.</p>

          <form action={action} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Имэйл</Label>
              <Input id="email" name="email" type="email" placeholder="agent1@smartbrokers.mn" required autoComplete="email" />
            </div>
            <div>
              <Label htmlFor="password">Нууц үг</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required autoComplete="current-password" />
            </div>
            {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Нэвтэрч байна…" : "Нэвтрэх"}
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-ink-100 bg-white p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-700">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-600" /> Демо хэрэглэгчид — нууц үг: <code className="rounded bg-ink-100 px-1">Demo1234</code>
            </p>
            <ul className="space-y-1 text-xs text-ink-700/80">
              {DEMO_USERS.map(([role, email]) => (
                <li key={email} className="flex justify-between gap-2">
                  <span>{role}</span>
                  <code className="text-ink-900">{email}</code>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
