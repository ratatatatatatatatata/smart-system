import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CustomerForm } from "../../customer-form";
import { saveCustomer } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await prisma.customer.findUnique({ where: { id } });
  if (!c) notFound();
  return (
    <div>
      <PageHeader title={`Засах — ${c.lastName} ${c.firstName}`} />
      <Card>
        <CardContent>
          <CustomerForm
            action={saveCustomer.bind(null, id)}
            defaults={{
              firstName: c.firstName, lastName: c.lastName, registerNumber: c.registerNumber,
              phone: c.phone ?? "", email: c.email ?? "", address: c.address ?? "", type: c.type, notes: c.notes ?? "",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
