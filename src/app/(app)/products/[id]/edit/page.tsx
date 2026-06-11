import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { ProductForm } from "../../product-form";
import { saveProduct } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, companies, categories, subcategories] = await Promise.all([
    prisma.insuranceProduct.findUnique({ where: { id } }),
    prisma.insuranceCompany.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceSubcategory.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <div>
      <PageHeader title={`Бүтээгдэхүүн засах — ${product.name}`} />
      <ProductForm
        action={saveProduct.bind(null, id)}
        product={{
          ...product,
          basePremium: Number(product.basePremium), premiumRate: Number(product.premiumRate),
          minPremium: Number(product.minPremium), maxPremium: Number(product.maxPremium),
        }}
        companies={companies} categories={categories} subcategories={subcategories}
      />
    </div>
  );
}
