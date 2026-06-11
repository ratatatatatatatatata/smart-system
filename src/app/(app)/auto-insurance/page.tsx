import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { AutoFlow } from "./auto-flow";

export const dynamic = "force-dynamic";

export default async function AutoInsurancePage() {
  const s = await getSession();
  const [products, branches] = await Promise.all([
    prisma.insuranceProduct.findMany({
      where: { isActive: true, OR: [{ isVehicle: true }, { category: { isVehicle: true } }] },
      orderBy: { name: "asc" }, include: { company: true },
    }),
    prisma.branch.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="Авто даатгал" subtitle="Жолоочийн болон тээврийн хэрэгслийн даатгалын хурдан урсгал" />
      <AutoFlow
        defaultBranchId={s?.branchId ?? ""}
        products={products.map((p) => ({ id: p.id, name: `${p.company.name} — ${p.name}`, durations: p.durations }))}
        branches={branches.map((b) => ({ id: b.id, name: b.name }))}
      />
    </div>
  );
}
