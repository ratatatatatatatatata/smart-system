import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { GOV_SERVICES } from "../services";
import { GovLookup } from "./lookup";

export default async function GovServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = GOV_SERVICES.find((s) => s.slug === slug);
  if (!service) notFound();
  return (
    <div>
      <Link href="/gov-services" className="mb-2 inline-flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900">
        <ChevronLeft className="h-4 w-4" /> Төрийн үйлчилгээ
      </Link>
      <PageHeader title={service.name} subtitle={service.desc} />
      <GovLookup serviceName={service.name} slug={service.slug} />
    </div>
  );
}
