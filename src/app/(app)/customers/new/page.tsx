import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CustomerForm } from "../customer-form";
import { saveCustomer } from "../actions";

export default function NewCustomerPage() {
  return (
    <div>
      <PageHeader title="Шинэ харилцагч" subtitle="Регистрийн дугаараар ХУР лавлагаанаас мэдээлэл татаж болно (демо)" />
      <Card><CardContent><CustomerForm action={saveCustomer.bind(null, null)} /></CardContent></Card>
    </div>
  );
}
