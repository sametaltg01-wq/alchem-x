import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/ui";
import { PerfumeForm } from "@/components/admin/forms/PerfumeForm";
import { requireAdmin } from "@/lib/admin/auth";
import { perfumeToInput } from "@/lib/admin/convert";
import { mapPerfume, PERFUME_SELECT, type PerfumeRow } from "@/lib/db/mappers";

export const metadata = { title: "Parfümü düzenle" };

export default async function EditPerfume({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: cols }] = await Promise.all([
    supabase.from("perfumes").select(PERFUME_SELECT).eq("id", params.id).maybeSingle(),
    supabase.from("collections").select("id, name").order("sort_order"),
  ]);
  if (error) throw new Error(`Parfüm alınamadı: ${error.message}`);
  if (!data) notFound();
  const row = data as unknown as PerfumeRow & { collection_id: string | null };
  return (
    <>
      <PageHeader title={row.name} />
      <PerfumeForm initial={perfumeToInput(mapPerfume(row), row.collection_id ?? "")} collections={(cols ?? []) as { id: string; name: string }[]} />
    </>
  );
}
