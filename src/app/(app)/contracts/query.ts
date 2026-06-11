import type { Prisma, ContractStatus } from "@prisma/client";
import { CONTRACT_STATUS } from "@/lib/status";
import type { SessionUser } from "@/lib/auth";

export type ContractSP = {
  q?: string; from?: string; to?: string; company?: string; branch?: string;
  agent?: string; status?: string; category?: string; page?: string;
};

export function buildContractWhere(sp: ContractSP, s?: SessionUser | null): Prisma.ContractWhereInput {
  const where: Prisma.ContractWhereInput = {};
  const q = sp.q?.trim();
  if (q) {
    where.OR = [
      { contractNumber: { contains: q, mode: "insensitive" } },
      { policyNumber: { contains: q, mode: "insensitive" } },
      { customer: { registerNumber: { contains: q.toUpperCase() } } },
      { customer: { lastName: { contains: q, mode: "insensitive" } } },
      { customer: { firstName: { contains: q, mode: "insensitive" } } },
      { vehicle: { plateNumber: { contains: q.toUpperCase() } } },
    ];
  }
  if (sp.from || sp.to) {
    where.createdAt = {};
    if (sp.from) where.createdAt.gte = new Date(sp.from);
    if (sp.to) { const t = new Date(sp.to); t.setHours(23, 59, 59); where.createdAt.lte = t; }
  }
  if (sp.company) where.companyId = sp.company;
  if (sp.branch) where.branchId = sp.branch;
  if (sp.agent) where.agentId = sp.agent;
  if (sp.category) where.categoryId = sp.category;
  if (sp.status && sp.status in CONTRACT_STATUS) where.status = sp.status as ContractStatus;

  if (s?.role === "AGENT") where.agentId = s.id;
  if (s?.role === "BRANCH_MANAGER" && s.branchId) where.branchId = s.branchId;
  if (s?.role === "INSURER_VIEWER" && s.insurerId) where.companyId = s.insurerId;
  return where;
}
