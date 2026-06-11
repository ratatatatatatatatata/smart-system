"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";
import type { Role } from "@prisma/client";

const ROLES: Role[] = ["SUPER_ADMIN", "BROKER_ADMIN", "BRANCH_MANAGER", "AGENT", "FINANCE", "INSURER_VIEWER"];

const schema = z.object({
  name: z.string().min(2, "Нэр оруулна уу"),
  email: z.string().email("Имэйл буруу байна"),
  phone: z.string().optional(),
  role: z.enum(ROLES as [Role, ...Role[]]),
  branchId: z.string().optional(),
  insurerId: z.string().optional(),
  isActive: z.coerce.boolean(),
});

export async function saveUser(id: string | null, _prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  if (!can(s.role, "admin.manage")) return { error: "Эрх хүрэлцэхгүй байна." };
  const parsed = schema.safeParse({
    name: fd.get("name"), email: String(fd.get("email") ?? "").toLowerCase(), phone: fd.get("phone") || "",
    role: fd.get("role"), branchId: fd.get("branchId") || "", insurerId: fd.get("insurerId") || "",
    isActive: fd.get("isActive") === "on",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const d = parsed.data;
  const data = { ...d, branchId: d.branchId || null, insurerId: d.insurerId || null };

  if (id) {
    const old = await prisma.user.findUnique({ where: { id }, select: { name: true, email: true, role: true, branchId: true, isActive: true } });
    await prisma.user.update({ where: { id }, data });
    await writeAudit({ userId: s.id, action: "user.update", entityType: "User", entityId: id, oldValue: old, newValue: data });
  } else {
    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) return { error: "Энэ имэйл бүртгэлтэй байна." };
    const passwordHash = await bcrypt.hash("Demo1234", 10);
    const created = await prisma.user.create({ data: { ...data, passwordHash } });
    await writeAudit({ userId: s.id, action: "user.create", entityType: "User", entityId: created.id, newValue: { ...data } });
  }
  revalidatePath("/users");
  redirect("/users");
}

/** Mock password reset: sets password back to Demo1234 */
export async function resetPassword(id: string) {
  const s = await requireSession();
  if (!can(s.role, "admin.manage")) return;
  const passwordHash = await bcrypt.hash("Demo1234", 10);
  await prisma.user.update({ where: { id }, data: { passwordHash } });
  await writeAudit({ userId: s.id, action: "user.passwordReset", entityType: "User", entityId: id });
  revalidatePath("/users");
}
