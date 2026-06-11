import { Inbox } from "lucide-react";

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <div className="rounded-full bg-ink-100 p-3 text-ink-700">
        <Inbox className="h-6 w-6" />
      </div>
      <p className="text-sm font-medium text-ink-900">{title}</p>
      {hint && <p className="max-w-sm text-xs text-ink-700/70">{hint}</p>}
    </div>
  );
}
