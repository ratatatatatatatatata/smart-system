import { NextResponse } from "next/server";
import { lookupVehicle } from "@/lib/mock/vehicle";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const plate = searchParams.get("plate") ?? "";
  const result = await lookupVehicle(plate);
  if (!result) return NextResponse.json({ error: "Улсын дугаар буруу форматтай байна (жиш: 1234УБА)." }, { status: 400 });
  return NextResponse.json(result);
}
