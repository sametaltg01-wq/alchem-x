import Link from "next/link";
import { ActionButtons } from "@/components/admin/ActionButtons";
import { EmptyState, Flash, PageHeader } from "@/components/admin/ui";
import { deleteCollection, moveCollection } from "@/lib/admin/actions/collections";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Koleksiyonlar" };

export default async function CollectionsAdmin({ searchParams }: { searchParams: { ok?: string } }) {
  const { supabase } = await requireAdmin();
  const [{ data: cols, error }, { data: perfumes }] = await Promise.all([
    supabase.from("collections").select("id, name, slug, cover_image").order("sort_order").order("created_at"),
    supabase.from("perfumes").select("collection_id"),
  ]);
  if (error) throw new Error(`Koleksiyonlar alınamadı: ${error.message}`);
  const counts = new Map<string, number>();
  (perfumes ?? []).forEach((p) => p.collection_id && counts.set(p.collection_id as string, (counts.get(p.collection_id as string) ?? 0) + 1));

  return (
    <>
      <PageHeader title="Koleksiyonlar"><Link href="/admin/koleksiyonlar/yeni" className="a-btn a-btn-gold">Yeni koleksiyon</Link></PageHeader>
      <Flash ok={searchParams.ok} />
      {(cols ?? []).length === 0 ? <EmptyState text="Henüz koleksiyon yok." /> : (
        <ul className="border-t border-ink/15">
          {(cols ?? []).map((c) => (
            <li key={c.id as string} className="grid gap-4 border-b border-ink/15 py-5 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <Link href={`/admin/koleksiyonlar/${c.id}`} className="display text-3xl hover:text-gold">{c.name as string}</Link>
                <p className="mt-1 text-[0.82rem] font-light text-stone">{counts.get(c.id as string) ?? 0} parfüm, /koleksiyonlar/{c.slug as string}</p>
              </div>
              <div className="flex flex-col gap-2 md:items-end">
                <Link href={`/admin/koleksiyonlar/${c.id}`} className="a-btn a-btn-ghost a-btn-sm">Düzenle</Link>
                <ActionButtons items={[
                  { label: "Yukarı", run: moveCollection.bind(null, c.id as string, "up") },
                  { label: "Aşağı", run: moveCollection.bind(null, c.id as string, "down") },
                  { label: "Sil", tone: "danger", run: deleteCollection.bind(null, c.id as string), confirm: { title: "Koleksiyon silinsin mi?", text: `"${c.name}" kalıcı olarak silinecek. İçinde parfüm varsa silinemez.` } },
                ]} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
