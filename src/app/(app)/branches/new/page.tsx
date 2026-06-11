import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { BranchForm } from "../branch-form";
import { saveBranch } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewBranchPage() {
  const managers = await prisma.user.findMany({ where: { role: { in: ["BRANCH_MANAGER", "BROKER_ADMIN"] } }, select: { id: true, name: true } });
  return (
    <div>
      <PageHeader title="Шинэ салбар" />
      <Card><CardContent><BranchForm action={saveBranch.bind(null, null)} managers={managers} /></CardContent></Card>
    </div>
  );
}
