import { NextResponse } from "next/server";
import { lookupCitizen } from "@/lib/mock/citizen";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rn = searchParams.get("register") ?? "";
  const result = await lookupCitizen(rn);
  if (!result) return NextResponse.json({ error: "Регистрийн дугаар буруу форматтай байна (жиш: УБ95112233)." }, { status: 400 });
  return NextResponse.json(result);
}
