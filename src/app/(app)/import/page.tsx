import { PageHeader } from "@/components/page-header";
import { ImportClient } from "./import-client";

export default function ImportPage() {
  return (
    <div>
      <PageHeader title="Гэрээ импортлох" subtitle="CSV файлаас олон гэрээг нэг дор бүртгэх (DRAFT статустайгаар үүснэ)" />
      <ImportClient />
    </div>
  );
}
