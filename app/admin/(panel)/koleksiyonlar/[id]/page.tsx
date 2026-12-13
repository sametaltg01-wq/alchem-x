import { notFound } from "next/navigation";
import { ActionButtons } from "@/components/admin/ActionButtons";
import { AddToCollection } from "@/components/admin/AddToCollection";
import { CollectionForm } from "@/components/admin/forms/CollectionForm";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { assignPerfumeToCollection, movePerfume } from "@/lib/admin/actions/perfumes";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Koleksiyonu düzenle" };

export default async function EditCollection({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data: c, error }, { data: inside }, { data: others }] = await Promise.all([
    supabase.from("collections").select("*").eq("id", params.id).maybeSingle(),
    supabase.from("perfumes").select("id, name, status").eq("collection_id", params.id).order("sort_order").order("created_at"),
    supabase.from("perfumes").select("id, name, collection:collections(name)").neq("collection_id", params.id),
  ]);
  if (error) throw new Error(`Koleksiyon alınamadı: ${error.message}`);
  if (!c) notFound();
  const fromName = (v: unknown) => { const x = v as { name: string } | { name: string }[] | null; return (Array.isArray(x) ? x[0]?.name : x?.name) ?? "Koleksiyonsuz"; };

  return (
    <>
      <PageHeader title={c.name as string} />
      <CollectionForm initial={{ id: c.id as string, name: c.name as string, slug: c.slug as string, description: (c.description as string) ?? "", coverImage: (c.cover_image as string) ?? "" }} />

      <section className="mt-12 max-w-2xl">
        <h2 className="display text-3xl">Koleksiyondaki parfümler</h2>
        <ul className="mt-4 border-t border-ink/15">
          {(inside ?? []).length === 0 && <li className="py-4 font-light text-stone">Bu koleksiyonda henüz parfüm yok.</li>}
          {(inside ?? []).map((p) => (
            <li key={p.id as string} className="grid gap-3 border-b border-ink/15 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <p className="flex items-center gap-3">{p.name as string} <StatusBadge status={p.status as "draft" | "published"} /></p>
              <ActionButtons items={[
                { label: "Yukarı", run: movePerfume.bind(null, p.id as string, "up") },
                { label: "Aşağı", run: movePerfume.bind(null, p.id as string, "down") },
                { label: "Koleksiyondan çıkar", tone: "danger", run: assignPerfumeToCollection.bind(null, p.id as string, null), confirm: { title: "Koleksiyondan çıkarılsın mı?", text: `"${p.name}" bu koleksiyondan çıkarılacak. Yayındaki bir parfüm koleksiyonsuz kalamaz; önce başka koleksiyona taşıyın.`, confirmLabel: "Çıkar" } },
              ]} />
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <h3 className="a-label">Parfüm ekle</h3>
          <AddToCollection collectionId={c.id as string} options={(others ?? []).map((o) => ({ id: o.id as string, name: o.name as string, from: fromName(o.collection) }))} />
        </div>
      </section>
    </>
  );
}
