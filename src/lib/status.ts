import type { ContractStatus, PaymentStatus, RefundStatus, ClaimStatus } from "@prisma/client";

export const CONTRACT_STATUS: Record<ContractStatus, { label: string; tone: string }> = {
  DRAFT: { label: "Ноорог", tone: "gray" },
  PENDING_PAYMENT: { label: "Төлбөр хүлээгдэж буй", tone: "amber" },
  PAID: { label: "Төлөгдсөн", tone: "blue" },
  ACTIVE: { label: "Идэвхтэй", tone: "green" },
  EXPIRED: { label: "Хугацаа дууссан", tone: "gray" },
  CANCELLED: { label: "Цуцлагдсан", tone: "red" },
  REFUNDED: { label: "Буцаагдсан", tone: "purple" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: string }> = {
  UNPAID: { label: "Төлөгдөөгүй", tone: "gray" },
  PENDING: { label: "Хүлээгдэж буй", tone: "amber" },
  PAID: { label: "Төлөгдсөн", tone: "green" },
  FAILED: { label: "Амжилтгүй", tone: "red" },
};

export const REFUND_STATUS: Record<RefundStatus, { label: string; tone: string }> = {
  PENDING: { label: "Хүлээгдэж буй", tone: "amber" },
  APPROVED: { label: "Зөвшөөрсөн", tone: "blue" },
  REJECTED: { label: "Татгалзсан", tone: "red" },
  PAID: { label: "Олгосон", tone: "green" },
};

export const CLAIM_STATUS: Record<ClaimStatus, { label: string; tone: string }> = {
  SUBMITTED: { label: "Илгээсэн", tone: "gray" },
  REVIEWING: { label: "Хянаж буй", tone: "amber" },
  APPROVED: { label: "Зөвшөөрсөн", tone: "blue" },
  REJECTED: { label: "Татгалзсан", tone: "red" },
  PAID: { label: "Олгосон", tone: "green" },
};
