"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  name: z.string().min(2, "Нэр оруулна уу"),
  logoUrl: z.string().optional(),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Имэйл буруу").or(z.literal("")).optional(),
  commissionPct: z.coerce.number().min(0).max(100),
  isActive: z.coerce.boolean(),
  apiConnected: z.coerce.boolean(),
});

function parse(formData: FormData) {
  return schema.safeParse({
    name: formData.get("name"),
    logoUrl: formData.get("logoUrl") || "",
    contactPerson: formData.get("contactPerson") || "",
    phone: formData.get("phone") || "",
    email: formData.get("email") || "",
    commissionPct: formData.get("commissionPct") || 0,
    isActive: formData.get("isActive") === "on",
    apiConnected: formData.get("apiConnected") === "on",
  });
}

export async function saveCompany(id: string | null, _prev: { error?: string }, formData: FormData) {
  const s = await requireSession();
  if (!can(s.role, "admin.manage")) return { error: "Эрх хүрэлцэхгүй байна." };
  const parsed = parse(formData);
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const data = parsed.data;

  if (id) {
    const old = await prisma.insuranceCompany.findUnique({ where: { id } });
    await prisma.insuranceCompany.update({ where: { id }, data });
    await writeAudit({ userId: s.id, action: "company.update", entityType: "InsuranceCompany", entityId: id, oldValue: old, newValue: data });
  } else {
    const created = await prisma.insuranceCompany.create({ data });
    await writeAudit({ userId: s.id, action: "company.create", entityType: "InsuranceCompany", entityId: created.id, newValue: data });
  }
  revalidatePath("/companies");
  redirect("/companies");
}

export async function deleteCompany(id: string) {
  const s = await requireSession();
  if (s.role !== "SUPER_ADMIN") return;
  const used = await prisma.contract.count({ where: { companyId: id } });
  if (used > 0) {
    await prisma.insuranceCompany.update({ where: { id }, data: { isActive: false } });
  } else {
    await prisma.insuranceCompany.delete({ where: { id } });
  }
  await writeAudit({ userId: s.id, action: "company.delete", entityType: "InsuranceCompany", entityId: id });
  revalidatePath("/companies");
}
