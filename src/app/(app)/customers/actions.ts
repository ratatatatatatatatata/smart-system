"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  firstName: z.string().min(1, "Нэр оруулна уу"),
  lastName: z.string().min(1, "Овог оруулна уу"),
  registerNumber: z.string().min(4, "Регистрийн дугаар оруулна уу"),
  phone: z.string().optional(),
  email: z.string().email("Имэйл буруу").or(z.literal("")).optional(),
  address: z.string().optional(),
  type: z.enum(["INDIVIDUAL", "COMPANY"]),
  notes: z.string().optional(),
});

export async function saveCustomer(id: string | null, _prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const parsed = schema.safeParse({
    firstName: fd.get("firstName"), lastName: fd.get("lastName"),
    registerNumber: String(fd.get("registerNumber") ?? "").toUpperCase().trim(),
    phone: fd.get("phone") || "", email: fd.get("email") || "", address: fd.get("address") || "",
    type: fd.get("type") || "INDIVIDUAL", notes: fd.get("notes") || "",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const data = parsed.data;

  const dupe = await prisma.customer.findUnique({ where: { registerNumber: data.registerNumber } });
  if (dupe && dupe.id !== id) return { error: "Энэ регистрийн дугаартай харилцагч бүртгэлтэй байна." };

  if (id) {
    const old = await prisma.customer.findUnique({ where: { id } });
    await prisma.customer.update({ where: { id }, data });
    await writeAudit({ userId: s.id, action: "customer.update", entityType: "Customer", entityId: id, oldValue: old, newValue: data });
  } else {
    const created = await prisma.customer.create({ data });
    await writeAudit({ userId: s.id, action: "customer.create", entityType: "Customer", entityId: created.id, newValue: data });
  }
  revalidatePath("/customers");
  redirect("/customers");
}
