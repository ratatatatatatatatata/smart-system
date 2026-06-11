import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { buildReport, type ReportSP } from "@/app/(app)/reports/data";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sp = Object.fromEntries(req.nextUrl.searchParams.entries()) as ReportSP;
  const report = await buildReport(sp);
  const csv = "\uFEFF" + [report.headers, ...report.rows].map((r) => r.map(csvCell).join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="report-${sp.type ?? "sales"}-${Date.now()}.csv"`,
    },
  });
}
