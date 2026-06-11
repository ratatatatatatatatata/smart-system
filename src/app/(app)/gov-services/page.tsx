import Link from "next/link";
import { Stethoscope, ClipboardCheck, ArrowLeftRight, Receipt, AlertTriangle, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { GOV_SERVICES } from "./services";

const ICONS = { Stethoscope, ClipboardCheck, ArrowLeftRight, Receipt, AlertTriangle };

export default function GovServicesPage() {
  return (
    <div>
      <PageHeader title="Төрийн үйлчилгээ" subtitle="Тээврийн хэрэгсэлтэй холбоотой төрийн лавлагаанууд (демо)" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GOV_SERVICES.map((s) => {
          const Icon = ICONS[s.icon as keyof typeof ICONS];
          return (
            <Link key={s.slug} href={`/gov-services/${s.slug}`}>
              <Card className="group h-full transition hover:border-brand-300 hover:shadow-md">
                <CardContent className="flex h-full flex-col">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-semibold text-ink-900">{s.name}</h3>
                  <p className="mt-1 flex-1 text-sm text-ink-500">{s.desc}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-700">
                    Шалгах <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
