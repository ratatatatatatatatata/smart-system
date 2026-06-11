import { Badge } from "@/components/ui/badge";

export function StatusBadge({ map, value }: { map: Record<string, { label: string; tone: string }>; value: string }) {
  const s = map[value] ?? { label: value, tone: "gray" };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
