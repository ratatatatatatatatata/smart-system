import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { deleteCategory } from "../actions";
import { CategoryForms } from "./category-forms";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.insuranceCategory.findMany({
    orderBy: { name: "asc" },
    include: { subcategories: { orderBy: { name: "asc" } }, _count: { select: { products: true } } },
  });
  return (
    <div>
      <PageHeader title="Даатгалын ангилал" subtitle="Ангилал болон дэд ангиллын бүртгэл" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {categories.length === 0 && (
            <Card><CardContent><p className="py-6 text-center text-sm text-ink-400">Ангилал бүртгэгдээгүй байна.</p></CardContent></Card>
          )}
          {categories.map((c) => (
            <Card key={c.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle>{c.name}</CardTitle>
                  {c.isVehicle && <Badge tone="blue">Тээврийн</Badge>}
                  <span className="text-xs text-ink-400">{c._count.products} бүтээгдэхүүн</span>
                </div>
                {c._count.products === 0 && (
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <button type="submit" className="rounded-md p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600" title="Устгах">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </CardHeader>
              <CardContent>
                {c.subcategories.length === 0 ? (
                  <p className="text-sm text-ink-400">Дэд ангилал алга.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {c.subcategories.map((sc) => <Badge key={sc.id} tone="gray">{sc.name}</Badge>)}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <CategoryForms categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </div>
    </div>
  );
}
