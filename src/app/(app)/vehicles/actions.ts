"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  plateNumber: z.string().min(4, "Улсын дугаар оруулна уу"),
  ownerRegister: z.string().optional(),
  customerId: z.string().optional(),
  brand: z.string().min(1, "Үйлдвэрлэгч оруулна уу"),
  model: z.string().min(1, "Загвар оруулна уу"),
  year: z.coerce.number().int().min(1950).max(2030),
  engineCapacity: z.coerce.number().int().min(0).optional(),
  vin: z.string().optional(),
  color: z.string().optional(),
  hasTrailer: z.coerce.boolean().optional(),
  inspectionPassed: z.coerce.boolean().optional(),
  taxPaid: z.coerce.boolean().optional(),
  hasFines: z.coerce.boolean().optional(),
});

export async function saveVehicle(id: string | null, _prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const s = await requireSession();
  const parsed = schema.safeParse({
    plateNumber: String(fd.get("plateNumber") ?? "").toUpperCase().trim(),
    ownerRegister: String(fd.get("ownerRegister") ?? "").toUpperCase().trim(),
    customerId: fd.get("customerId") || "",
    brand: fd.get("brand"), model: fd.get("model"),
    year: fd.get("year") || 2020,
    engineCapacity: fd.get("engineCapacity") || 0,
    vin: fd.get("vin") || "", color: fd.get("color") || "",
    hasTrailer: fd.get("hasTrailer") === "on",
    inspectionPassed: fd.get("inspectionPassed") === "on",
    taxPaid: fd.get("taxPaid") === "on",
    hasFines: fd.get("hasFines") === "on",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const { customerId, ...rest } = parsed.data;
  const data = { ...rest, customerId: customerId || null };

  const dupe = await prisma.vehicle.findUnique({ where: { plateNumber: data.plateNumber } });
  if (dupe && dupe.id !== id) return { error: "Энэ улсын дугаартай тээврийн хэрэгсэл бүртгэлтэй байна." };

  if (id) {
    const old = await prisma.vehicle.findUnique({ where: { id } });
    await prisma.vehicle.update({ where: { id }, data });
    await writeAudit({ userId: s.id, action: "vehicle.update", entityType: "Vehicle", entityId: id, oldValue: old, newValue: data });
  } else {
    const created = await prisma.vehicle.create({ data });
    await writeAudit({ userId: s.id, action: "vehicle.create", entityType: "Vehicle", entityId: created.id, newValue: data });
  }
  revalidatePath("/vehicles");
  redirect("/vehicles");
}
