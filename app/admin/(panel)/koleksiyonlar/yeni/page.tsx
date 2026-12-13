import { PageHeader } from "@/components/admin/ui";
import { CollectionForm } from "@/components/admin/forms/CollectionForm";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Yeni koleksiyon" };

export default async function NewCollection() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Yeni koleksiyon" />
      <CollectionForm initial={{ name: "", slug: "", description: "", coverImage: "" }} />
    </>
  );
}
