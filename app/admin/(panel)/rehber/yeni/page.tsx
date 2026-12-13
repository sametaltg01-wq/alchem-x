import { GuideForm } from "@/components/admin/forms/GuideForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Yeni rehber başlığı" };

export default async function NewGuide() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Yeni rehber başlığı" />
      <GuideForm initial={{ title: "", slug: "", summary: "", image: "", body: "", sortOrder: "0", status: "draft" }} />
    </>
  );
}
