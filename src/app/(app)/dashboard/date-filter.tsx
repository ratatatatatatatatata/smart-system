import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function DateFilter({ from, to, action = "/dashboard" }: { from: string; to: string; action?: string }) {
  return (
    <form className="flex flex-wrap items-end gap-2" action={action}>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-ink-700">Эхлэх огноо</label>
        <Input type="date" name="from" defaultValue={from} className="w-40" />
      </div>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-ink-700">Дуусах огноо</label>
        <Input type="date" name="to" defaultValue={to} className="w-40" />
      </div>
      <Button type="submit" variant="outline">Шүүх</Button>
    </form>
  );
}
