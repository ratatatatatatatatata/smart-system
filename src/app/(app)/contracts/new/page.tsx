import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { ContractWizard } from "./wizard";

export const dynamic = "force-dynamic";

export default async function NewContractPage() {
  const s = await getSession();
  const [companies, categories, subcategories, products, branches, customers, vehicles] = await Promise.all([
    prisma.insuranceCompany.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.insuranceCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceSubcategory.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceProduct.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.branch.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.customer.findMany({ orderBy: { lastName: "asc" } }),
    prisma.vehicle.findMany({ orderBy: { plateNumber: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Шинэ гэрээ" subtitle="Алхам алхмаар гэрээ үүсгэх" />
      <ContractWizard
        defaultBranchId={s?.branchId ?? ""}
        companies={companies.map((c) => ({ id: c.id, name: c.name }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name, isVehicle: c.isVehicle }))}
        subcategories={subcategories.map((sc) => ({ id: sc.id, name: sc.name, categoryId: sc.categoryId }))}
        products={products.map((p) => ({
          id: p.id, name: p.name, companyId: p.companyId, categoryId: p.categoryId,
          subcategoryId: p.subcategoryId, pricingType: p.pricingType,
          durations: p.durations, isVehicle: p.isVehicle, premiumRate: Number(p.premiumRate),
        }))}
        branches={branches.map((b) => ({ id: b.id, name: b.name }))}
        customers={customers.map((c) => ({ id: c.id, name: `${c.lastName} ${c.firstName}`, registerNumber: c.registerNumber }))}
        vehicles={vehicles.map((v) => ({ id: v.id, plateNumber: v.plateNumber, label: `${v.plateNumber} — ${v.brand} ${v.model}`, engineCapacity: v.engineCapacity ?? 0, hasTrailer: v.hasTrailer }))}
      />
    </div>
  );
}
