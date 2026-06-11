import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { UserForm } from "../user-form";
import { saveUser } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewUserPage() {
  const [branches, insurers] = await Promise.all([
    prisma.branch.findMany({ select: { id: true, name: true } }),
    prisma.insuranceCompany.findMany({ select: { id: true, name: true } }),
  ]);
  return (
    <div>
      <PageHeader title="Шинэ хэрэглэгч" />
      <Card><CardContent><UserForm action={saveUser.bind(null, null)} branches={branches} insurers={insurers} isNew /></CardContent></Card>
    </div>
  );
}
