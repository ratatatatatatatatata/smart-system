"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession, getSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Имэйл болон нууц үгээ оруулна уу." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) return { error: "Имэйл эсвэл нууц үг буруу байна." };
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "Имэйл эсвэл нууц үг буруу байна." };

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    branchId: user.branchId,
    insurerId: user.insurerId,
  });
  await writeAudit({ userId: user.id, action: "user.login", entityType: "User", entityId: user.id });
  redirect("/dashboard");
}

export async function logoutAction() {
  const s = await getSession();
  if (s) await writeAudit({ userId: s.id, action: "user.logout", entityType: "User", entityId: s.id });
  await destroySession();
  redirect("/login");
}
