import Link from "next/link";
import { ActionButtons, type ActionItem } from "@/components/admin/ActionButtons";
import { EmptyState, Flash, PageHeader, StatusBadge } from "@/components/admin/ui";
import { deletePerfume, setPerfumeStatus, togglePerfumeFeatured } from "@/lib/admin/actions/perfumes";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Parfümler" };

export default async function PerfumesAdmin({ searchParams }: { searchParams: { ok?: string; q?: string; durum?: string } }) {
  const { supabase } = await requireAdmin();
  let q = supabase.from("perfumes").select("id, name, slug, status, is_featured, main_image, collection:collections(name)").order("sort_order").order("created_at");
  if (searchParams.durum === "published" || searchParams.durum === "draft") q = q.eq("status", searchParams.durum);
  const { data, error } = await q;
  if (error) throw new Error(`Parfümler alınamadı: ${error.message}`);
  const needle = (searchParams.q ?? "").toLocaleLowerCase("tr");
  const rows = (data ?? []).filter((r) => !needle || (r.name as string).toLocaleLowerCase("tr").includes(needle));
  const coll = (r: { collection: unknown }) => { const c = r.collection as { name: string } | { name: string }[] | null; return (Array.isArray(c) ? c[0]?.name : c?.name) ?? "Koleksiyonsuz"; };

  return (
    <>
      <PageHeader title="Parfümler"><Link href="/admin/parfumler/yeni" className="a-btn a-btn-gold">Yeni parfüm</Link></PageHeader>
      <Flash ok={searchParams.ok} />
      <form className="mb-6 flex flex-wrap gap-3">
        <input name="q" defaultValue={searchParams.q} placeholder="Parfüm ara" aria-label="Parfüm ara" className="a-input max-w-xs" />
        <select name="durum" defaultValue={searchParams.durum ?? ""} aria-label="Duruma göre filtrele" className="a-input max-w-[10rem]">
          <option value="">Tümü</option><option value="published">Yayında</option><option value="draft">Taslak</option>
        </select>
        <button className="a-btn a-btn-ghost">Filtrele</button>
      </form>
      {rows.length === 0 ? <EmptyState text="Gösterilecek parfüm yok." /> : (
        <ul className="border-t border-ink/15">
          {rows.map((r) => {
            const id = r.id as string, published = r.status === "published";
            const items: ActionItem[] = [
              { label: published ? "Taslağa al" : "Yayınla", run: setPerfumeStatus.bind(null, id, published ? "draft" : "published"), tone: published ? undefined : "gold" },
              { label: r.is_featured ? "Öne çıkarmayı kaldır" : "Öne çıkar", run: togglePerfumeFeatured.bind(null, id, !r.is_featured) },
              { label: "Sil", tone: "danger", run: deletePerfume.bind(null, id), confirm: { title: "Parfüm silinsin mi?", text: `"${r.name}" kalıcı olarak silinecek. Bu işlem geri alınamaz.` } },
            ];
            return (
              <li key={id} className="grid gap-4 border-b border-ink/15 py-5 md:grid-cols-[4rem_1fr_auto] md:items-center">
                {r.main_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.main_image as string} alt="" className="h-20 w-16 object-cover" />
                ) : <div className="flex h-20 w-16 items-center justify-center border border-dashed border-ink/25 text-[0.7rem] text-stone">Yok</div>}
                <div>
                  <Link href={`/admin/parfumler/${id}`} className="display text-3xl hover:text-gold">{r.name as string}</Link>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-[0.82rem] font-light text-stone">
                    {coll(r)} <StatusBadge status={r.status as "draft" | "published"} />
                    {r.is_featured && <span className="a-badge border-gold text-ink">Öne çıkan</span>}
                  </p>
                </div>
                <div className="flex flex-col gap-2 md:max-w-md md:items-end"><Link href={`/admin/parfumler/${id}`} className="a-btn a-btn-ghost a-btn-sm">Düzenle</Link><ActionButtons items={items} /></div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
