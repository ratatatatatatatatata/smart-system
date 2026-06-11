import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { BranchForm } from "../../branch-form";
import { saveBranch } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditBranchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [b, managers] = await Promise.all([
    prisma.branch.findUnique({ where: { id } }),
    prisma.user.findMany({ where: { role: { in: ["BRANCH_MANAGER", "BROKER_ADMIN"] } }, select: { id: true, name: true } }),
  ]);
  if (!b) notFound();
  return (
    <div>
      <PageHeader title={`Засах — ${b.name}`} />
      <Card>
        <CardContent>
          <BranchForm
            action={saveBranch.bind(null, id)}
            managers={managers}
            defaults={{ name: b.name, address: b.address ?? "", phone: b.phone ?? "", managerId: b.managerId ?? "", salesTarget: Number(b.salesTarget), isActive: b.isActive }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
