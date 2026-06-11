"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { writeAudit } from "@/lib/audit";

export async function saveSettings(_prev: { error?: string; ok?: boolean }, fd: FormData): Promise<{ error?: string; ok?: boolean }> {
  const s = await requireSession();
  if (!can(s.role, "admin.manage")) return { error: "Эрх хүрэлцэхгүй" };

  const groups: Record<string, Record<string, unknown>> = {
    company_profile: {
      name: fd.get("company_name") || "Smart Brokers LLC",
      phone: fd.get("company_phone") || "",
      email: fd.get("company_email") || "",
      address: fd.get("company_address") || "",
    },
    contract_numbering: {
      prefix: String(fd.get("number_prefix") || "SB"),
      seq: Number(fd.get("number_seq") || 0),
    },
    notifications: {
      expiryReminderDays: Number(fd.get("expiry_days") || 14),
      sendEmail: fd.get("notify_email") === "on",
      sendSms: fd.get("notify_sms") === "on",
    },
    payment: {
      provider: "QPAY_MOCK",
      autoActivateOnPaid: fd.get("auto_activate") === "on",
    },
    report: {
      defaultRange: String(fd.get("report_range") || "month"),
    },
  };

  for (const [key, value] of Object.entries(groups)) {
    await prisma.setting.upsert({ where: { key }, update: { value: value as object }, create: { key, value: value as object } });
  }
  await writeAudit({ userId: s.id, action: "settings.update", entityType: "Setting", newValue: groups });
  revalidatePath("/settings");
  return { ok: true };
}
