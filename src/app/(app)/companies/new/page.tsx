import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CompanyForm } from "../company-form";
import { saveCompany } from "../actions";

export default function NewCompanyPage() {
  return (
    <div>
      <PageHeader title="Шинэ даатгалын компани" />
      <Card><CardContent><CompanyForm action={saveCompany.bind(null, null)} /></CardContent></Card>
    </div>
  );
}
