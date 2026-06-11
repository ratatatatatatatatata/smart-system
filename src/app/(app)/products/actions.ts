"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

const productSchema = z.object({
  name: z.string().min(1, "Нэр оруулна уу"),
  companyId: z.string().min(1, "Даатгалын компани сонгоно уу"),
  categoryId: z.string().min(1, "Ангилал сонгоно уу"),
  subcategoryId: z.string().optional(),
  pricingType: z.enum(["FIXED", "PERCENT_OF_VALUATION", "DURATION_BASED", "VEHICLE_BASED"]),
  basePremium: z.coerce.number().min(0).optional(),
  premiumRate: z.coerce.number().min(0).optional(),
  minPremium: z.coerce.number().min(0).optional(),
  maxPremium: z.coerce.number().min(0).optional(),
  durations: z.string().optional(),
  isVehicle: z.coerce.boolean().optional(),
  description: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
});

export async function saveProduct(id: string | null, _prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const parsed = productSchema.safeParse({
    name: fd.get("name"), companyId: fd.get("companyId"), categoryId: fd.get("categoryId"),
    subcategoryId: fd.get("subcategoryId") || "",
    pricingType: fd.get("pricingType"),
    basePremium: fd.get("basePremium") || 0,
    premiumRate: fd.get("premiumRate") || 0,
    minPremium: fd.get("minPremium") || 0,
    maxPremium: fd.get("maxPremium") || 0,
    durations: fd.get("durations") || "1",
    isVehicle: fd.get("isVehicle") === "on",
    description: fd.get("description") || "",
    isActive: fd.get("isActive") !== "off",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const d = parsed.data;
  const durations = (d.durations ?? "1").split(",").map((x) => parseInt(x.trim())).filter((x) => [1, 2, 3].includes(x));
  if (durations.length === 0) durations.push(1);
  const data = {
    name: d.name, companyId: d.companyId, categoryId: d.categoryId,
    subcategoryId: d.subcategoryId || null,
    pricingType: d.pricingType,
    basePremium: d.basePremium ?? 0, premiumRate: d.premiumRate ?? 0,
    minPremium: d.minPremium ?? 0, maxPremium: d.maxPremium ?? 0,
    durations, isVehicle: !!d.isVehicle, description: d.description || null,
    isActive: true,
  };
  if (id) {
    const old = await prisma.insuranceProduct.findUnique({ where: { id } });
    await prisma.insuranceProduct.update({ where: { id }, data });
    await writeAudit({ userId: s.id, action: "product.update", entityType: "InsuranceProduct", entityId: id, oldValue: old, newValue: data });
  } else {
    const created = await prisma.insuranceProduct.create({ data });
    await writeAudit({ userId: s.id, action: "product.create", entityType: "InsuranceProduct", entityId: created.id, newValue: data });
  }
  revalidatePath("/products");
  redirect("/products");
}

export async function toggleProduct(id: string) {
  const s = await requireSession();
  const p = await prisma.insuranceProduct.findUnique({ where: { id } });
  if (!p) return;
  await prisma.insuranceProduct.update({ where: { id }, data: { isActive: !p.isActive } });
  await writeAudit({ userId: s.id, action: "product.toggle", entityType: "InsuranceProduct", entityId: id, newValue: { isActive: !p.isActive } });
  revalidatePath("/products");
}

export async function saveCategory(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const name = String(fd.get("name") ?? "").trim();
  if (!name) return { error: "Ангиллын нэр оруулна уу" };
  const isVehicle = fd.get("isVehicle") === "on";
  const created = await prisma.insuranceCategory.create({ data: { name, isVehicle } });
  await writeAudit({ userId: s.id, action: "category.create", entityType: "InsuranceCategory", entityId: created.id, newValue: { name, isVehicle } });
  revalidatePath("/products/categories");
  return {};
}

export async function saveSubcategory(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const name = String(fd.get("name") ?? "").trim();
  const categoryId = String(fd.get("categoryId") ?? "");
  if (!name || !categoryId) return { error: "Нэр болон ангилал сонгоно уу" };
  const created = await prisma.insuranceSubcategory.create({ data: { name, categoryId } });
  await writeAudit({ userId: s.id, action: "subcategory.create", entityType: "InsuranceSubcategory", entityId: created.id, newValue: { name, categoryId } });
  revalidatePath("/products/categories");
  return {};
}

export async function deleteCategory(fd: FormData) {
  const s = await requireSession();
  const id = String(fd.get("id"));
  const count = await prisma.insuranceProduct.count({ where: { categoryId: id } });
  if (count > 0) { revalidatePath("/products/categories"); return; }
  await prisma.insuranceSubcategory.deleteMany({ where: { categoryId: id } });
  await prisma.insuranceCategory.delete({ where: { id } });
  await writeAudit({ userId: s.id, action: "category.delete", entityType: "InsuranceCategory", entityId: id });
  revalidatePath("/products/categories");
}
