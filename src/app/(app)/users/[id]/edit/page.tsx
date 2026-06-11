import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { UserForm } from "../../user-form";
import { saveUser } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [u, branches, insurers] = await Promise.all([
    prisma.user.findUnique({ where: { id } }),
    prisma.branch.findMany({ select: { id: true, name: true } }),
    prisma.insuranceCompany.findMany({ select: { id: true, name: true } }),
  ]);
  if (!u) notFound();
  return (
    <div>
      <PageHeader title={`Засах — ${u.name}`} />
      <Card>
        <CardContent>
          <UserForm
            action={saveUser.bind(null, id)}
            branches={branches}
            insurers={insurers}
            defaults={{ name: u.name, email: u.email, phone: u.phone ?? "", role: u.role, branchId: u.branchId ?? "", insurerId: u.insurerId ?? "", isActive: u.isActive }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
