"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  name: z.string().min(2, "Салбарын нэр оруулна уу"),
  address: z.string().optional(),
  phone: z.string().optional(),
  managerId: z.string().optional(),
  salesTarget: z.coerce.number().min(0),
  isActive: z.coerce.boolean(),
});

export async function saveBranch(id: string | null, _prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  if (!can(s.role, "admin.manage")) return { error: "Эрх хүрэлцэхгүй байна." };
  const parsed = schema.safeParse({
    name: fd.get("name"), address: fd.get("address") || "", phone: fd.get("phone") || "",
    managerId: fd.get("managerId") || "", salesTarget: fd.get("salesTarget") || 0,
    isActive: fd.get("isActive") === "on",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const d = parsed.data;
  const data = { ...d, managerId: d.managerId || null };
  if (id) {
    const old = await prisma.branch.findUnique({ where: { id } });
    await prisma.branch.update({ where: { id }, data });
    await writeAudit({ userId: s.id, action: "branch.update", entityType: "Branch", entityId: id, oldValue: old, newValue: data });
  } else {
    const created = await prisma.branch.create({ data });
    await writeAudit({ userId: s.id, action: "branch.create", entityType: "Branch", entityId: created.id, newValue: data });
  }
  revalidatePath("/branches");
  redirect("/branches");
}
