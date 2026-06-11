import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { VehicleForm } from "../vehicle-form";
import { saveVehicle } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewVehiclePage() {
  const customers = await prisma.customer.findMany({ orderBy: { lastName: "asc" } });
  return (
    <div>
      <PageHeader title="Шинэ тээврийн хэрэгсэл" subtitle="Улсын дугаараар лавлаж мэдээллийг автоматаар бөглөх боломжтой (mock)" />
      <VehicleForm action={saveVehicle.bind(null, null)} customers={customers.map((c) => ({ id: c.id, name: `${c.lastName} ${c.firstName} (${c.registerNumber})` }))} />
    </div>
  );
}
