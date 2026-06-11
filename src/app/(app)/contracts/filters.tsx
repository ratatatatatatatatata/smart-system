"use client";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { ContractSP } from "./query";

type Opt = { id: string; name: string };

export function ContractFilters({
  sp, companies, branches, agents, categories, statuses, action = "/contracts",
}: {
  sp: ContractSP;
  companies: Opt[]; branches: Opt[]; agents: Opt[]; categories: Opt[];
  statuses: { value: string; label: string }[];
  action?: string;
}) {
  return (
    <form method="GET" action={action} className="grid gap-2 border-b border-ink-100 p-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-9">
      <Input name="q" defaultValue={sp.q ?? ""} placeholder="Дугаар, регистр, улсын №…" className="xl:col-span-2" />
      <Input name="from" type="date" defaultValue={sp.from ?? ""} />
      <Input name="to" type="date" defaultValue={sp.to ?? ""} />
      <Select name="company" defaultValue={sp.company ?? ""}>
        <option value="">Бүх компани</option>
        {companies.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </Select>
      <Select name="branch" defaultValue={sp.branch ?? ""}>
        <option value="">Бүх салбар</option>
        {branches.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </Select>
      <Select name="agent" defaultValue={sp.agent ?? ""}>
        <option value="">Бүх агент</option>
        {agents.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </Select>
      <Select name="category" defaultValue={sp.category ?? ""}>
        <option value="">Бүх ангилал</option>
        {categories.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </Select>
      <Select name="status" defaultValue={sp.status ?? ""}>
        <option value="">Бүх статус</option>
        {statuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Select>
      <Button type="submit" variant="secondary" className="xl:col-start-9">Шүүх</Button>
    </form>
  );
}
