import { PageHeader } from "@/components/admin/ui";
import { PerfumeForm } from "@/components/admin/forms/PerfumeForm";
import { requireAdmin } from "@/lib/admin/auth";
import { emptyPerfume } from "@/lib/admin/defaults";

export const metadata = { title: "Yeni parfüm" };

export default async function NewPerfume() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("collections").select("id, name").order("sort_order");
  return (
    <>
      <PageHeader title="Yeni parfüm" />
      <PerfumeForm initial={emptyPerfume} collections={(data ?? []) as { id: string; name: string }[]} />
    </>
  );
}
