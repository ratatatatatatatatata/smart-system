import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await prisma.setting.findMany();
  const get = (key: string) => (settings.find((s) => s.key === key)?.value ?? {}) as Record<string, unknown>;
  return (
    <div>
      <PageHeader title="Тохиргоо" subtitle="Системийн ерөнхий тохиргоо" />
      <SettingsForm
        companyProfile={get("company_profile")}
        numbering={get("contract_numbering")}
        notifications={get("notifications")}
        payment={get("payment")}
        report={get("report")}
      />
    </div>
  );
}
