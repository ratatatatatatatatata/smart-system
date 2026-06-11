import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { VehicleForm } from "../../vehicle-form";
import { saveVehicle } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditVehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [vehicle, customers] = await Promise.all([
    prisma.vehicle.findUnique({ where: { id } }),
    prisma.customer.findMany({ orderBy: { lastName: "asc" } }),
  ]);
  if (!vehicle) notFound();
  return (
    <div>
      <PageHeader title={`Тээвэр засах — ${vehicle.plateNumber}`} />
      <VehicleForm
        action={saveVehicle.bind(null, id)}
        vehicle={{ ...vehicle, engineCapacity: vehicle.engineCapacity ?? undefined }}
        customers={customers.map((c) => ({ id: c.id, name: `${c.lastName} ${c.firstName} (${c.registerNumber})` }))}
      />
    </div>
  );
}
