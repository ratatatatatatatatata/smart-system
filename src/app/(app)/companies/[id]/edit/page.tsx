import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CompanyForm } from "../../company-form";
import { saveCompany } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await prisma.insuranceCompany.findUnique({ where: { id } });
  if (!c) notFound();
  return (
    <div>
      <PageHeader title={`Засах — ${c.name}`} />
      <Card>
        <CardContent>
          <CompanyForm
            action={saveCompany.bind(null, id)}
            defaults={{
              name: c.name, logoUrl: c.logoUrl ?? "", contactPerson: c.contactPerson ?? "",
              phone: c.phone ?? "", email: c.email ?? "", commissionPct: Number(c.commissionPct),
              isActive: c.isActive, apiConnected: c.apiConnected,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
