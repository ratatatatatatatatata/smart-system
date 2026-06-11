import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { ClaimForm } from "./claim-form";

export const dynamic = "force-dynamic";

export default async function NewClaimPage() {
  const contracts = await prisma.contract.findMany({
    where: { status: { in: ["ACTIVE", "PAID"] } },
    orderBy: { createdAt: "desc" }, take: 300,
    include: { customer: true },
  });
  return (
    <div>
      <PageHeader title="Нөхөн төлбөрийн хүсэлт" subtitle="Зөвхөн идэвхтэй/төлөгдсөн гэрээнд хүсэлт гаргана" />
      <ClaimForm contracts={contracts.map((c) => ({ id: c.id, label: `${c.contractNumber} — ${c.customer.lastName} ${c.customer.firstName}` }))} />
    </div>
  );
}
