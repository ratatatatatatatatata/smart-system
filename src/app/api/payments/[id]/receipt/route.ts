import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { money, fmtDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Mock payment receipt (HTML). */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const p = await prisma.payment.findUnique({ where: { id }, include: { contract: { include: { customer: true, company: true } } } });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const html = `<!doctype html><html lang="mn"><head><meta charset="utf-8"><title>Баримт ${p.invoiceNumber}</title>
<style>body{font-family:system-ui,sans-serif;max-width:420px;margin:32px auto;color:#13231c;padding:0 16px}
.box{border:2px dashed #c9d6d0;border-radius:12px;padding:20px}
h1{font-size:16px;margin:0 0 12px}.row{display:flex;justify-content:space-between;font-size:14px;padding:4px 0}
.total{border-top:1px solid #e6ece9;margin-top:8px;padding-top:8px;font-weight:700;color:#1b7a52}
.mock{margin-top:16px;color:#9aa8a1;font-size:11px;text-align:center}</style></head><body>
<div class="box">
<h1>Төлбөрийн баримт (Mock)</h1>
<div class="row"><span>Нэхэмжлэх</span><b>${p.invoiceNumber}</b></div>
<div class="row"><span>Гэрээ</span><span>${p.contract.contractNumber}</span></div>
<div class="row"><span>Харилцагч</span><span>${p.contract.customer.lastName} ${p.contract.customer.firstName}</span></div>
<div class="row"><span>Компани</span><span>${p.contract.company.name}</span></div>
<div class="row"><span>Төлсөн</span><span>${p.paidAt ? fmtDateTime(p.paidAt) : "—"}</span></div>
<div class="row total"><span>Дүн</span><span>${money(Number(p.amount))}</span></div>
</div>
<p class="mock">Демо баримт — НӨАТ-ын баримт (ebarimt) интеграцийг бодит хувилбарт холбоно.</p>
</body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
