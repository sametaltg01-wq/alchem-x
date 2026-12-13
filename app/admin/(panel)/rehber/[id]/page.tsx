import { notFound } from "next/navigation";
import { GuideForm } from "@/components/admin/forms/GuideForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { serializeSections } from "@/lib/admin/validate";

export const metadata = { title: "Rehber başlığını düzenle" };

export default async function EditGuide({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { supabase } = await requireAdmin();
  const { data: g, error } = await supabase.from("guide_articles").select("*").eq("id", params.id).maybeSingle();
  if (error) throw new Error(`Rehber içeriği alınamadı: ${error.message}`);
  if (!g) notFound();
  return (
    <>
      <PageHeader title={g.title as string} />
      <GuideForm initial={{
        id: g.id as string, title: g.title as string, slug: g.slug as string, summary: g.summary as string,
        image: (g.image as string) ?? "", body: serializeSections(Array.isArray(g.sections) ? g.sections : []),
        sortOrder: String(g.sort_order ?? 0), status: g.status as "draft" | "published",
      }} />
    </>
  );
}
