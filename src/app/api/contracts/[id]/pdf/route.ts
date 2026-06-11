import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { money, fmtDate } from "@/lib/format";
import { CONTRACT_STATUS } from "@/lib/status";

export const dynamic = "force-dynamic";

/** Mock PDF: returns a print-ready HTML document (replace with real PDF generation later). */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const c = await prisma.contract.findUnique({
    where: { id },
    include: { company: true, branch: true, agent: true, customer: true, vehicle: true, category: true, product: true },
  });
  if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const html = `<!doctype html><html lang="mn"><head><meta charset="utf-8"><title>Гэрээ ${c.contractNumber}</title>
<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:32px auto;color:#13231c;padding:0 16px}
h1{font-size:20px;border-bottom:3px solid #23a26d;padding-bottom:8px}
table{width:100%;border-collapse:collapse;margin:16px 0;font-size:14px}
td{padding:6px 8px;border-bottom:1px solid #e6ece9}td:first-child{color:#6b7d75;width:240px}
.total{font-size:16px;font-weight:700;color:#1b7a52}
.badge{display:inline-block;background:#e9f7f0;color:#1b7a52;padding:2px 10px;border-radius:99px;font-size:12px}
.mock{margin-top:24px;color:#9aa8a1;font-size:12px;text-align:center}
@media print{.noprint{display:none}}</style></head><body>
<p class="noprint" style="text-align:right"><button onclick="print()">Хэвлэх</button></p>
<h1>Smart Brokers — Даатгалын гэрээ</h1>
<p><b>${c.contractNumber}</b> &nbsp; <span class="badge">${CONTRACT_STATUS[c.status].label}</span></p>
<table>
<tr><td>Даатгалын гэрээний дугаар</td><td>${c.policyNumber ?? "—"}</td></tr>
<tr><td>Даатгалын компани</td><td>${c.company.name}</td></tr>
<tr><td>Бүтээгдэхүүн</td><td>${c.product.name} (${c.category.name})</td></tr>
<tr><td>Даатгуулагч</td><td>${c.customer.lastName} ${c.customer.firstName} (${c.customer.registerNumber})</td></tr>
<tr><td>Тээврийн хэрэгсэл</td><td>${c.vehicle ? `${c.vehicle.plateNumber} — ${c.vehicle.brand} ${c.vehicle.model}` : "—"}</td></tr>
<tr><td>Хүчинтэй хугацаа</td><td>${fmtDate(c.startDate)} → ${fmtDate(c.endDate)} (${c.durationYears} жил)</td></tr>
<tr><td>Үнэлгээний дүн</td><td>${money(Number(c.valuationAmount))}</td></tr>
<tr><td>Даатгалын хураамж</td><td>${money(Number(c.premiumAmount))}</td></tr>
<tr><td>Платформын шимтгэл</td><td>${money(Number(c.platformFee))}</td></tr>
<tr><td>Нийт төлбөр</td><td class="total">${money(Number(c.totalPayment))}</td></tr>
<tr><td>Салбар / Агент</td><td>${c.branch.name} / ${c.agent.name}</td></tr>
</table>
<p class="mock">Энэ нь демо (mock) PDF баримт юм. Бодит хувилбарт PDF үүсгэгчээр солино.</p>
</body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
