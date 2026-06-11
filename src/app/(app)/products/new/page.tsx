import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { ProductForm } from "../product-form";
import { saveProduct } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [companies, categories, subcategories] = await Promise.all([
    prisma.insuranceCompany.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.insuranceCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceSubcategory.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="Шинэ бүтээгдэхүүн" />
      <ProductForm action={saveProduct.bind(null, null)} companies={companies} categories={categories} subcategories={subcategories} />
    </div>
  );
}
