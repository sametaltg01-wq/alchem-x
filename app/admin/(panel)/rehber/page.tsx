import Link from "next/link";
import { ActionButtons } from "@/components/admin/ActionButtons";
import { EmptyState, Flash, PageHeader, StatusBadge } from "@/components/admin/ui";
import { deleteGuide } from "@/lib/admin/actions/guide";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Koku rehberi" };

export default async function GuideAdmin({ searchParams }: { searchParams: { ok?: string } }) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("guide_articles").select("id, title, slug, status, sort_order").order("sort_order");
  if (error) throw new Error(`Rehber içerikleri alınamadı: ${error.message}`);
  return (
    <>
      <PageHeader title="Koku rehberi"><Link href="/admin/rehber/yeni" className="a-btn a-btn-gold">Yeni başlık</Link></PageHeader>
      <Flash ok={searchParams.ok} />
      {(data ?? []).length === 0 ? <EmptyState text="Henüz rehber içeriği yok." /> : (
        <ul className="border-t border-ink/15">
          {(data ?? []).map((g) => (
            <li key={g.id as string} className="grid gap-4 border-b border-ink/15 py-5 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <Link href={`/admin/rehber/${g.id}`} className="display text-3xl hover:text-gold">{g.title as string}</Link>
                <p className="mt-1 flex items-center gap-3 text-[0.82rem] font-light text-stone">Sıra {g.sort_order as number} <StatusBadge status={g.status as "draft" | "published"} /></p>
              </div>
              <div className="flex flex-col gap-2 md:items-end">
                <Link href={`/admin/rehber/${g.id}`} className="a-btn a-btn-ghost a-btn-sm">Düzenle</Link>
                <ActionButtons items={[{ label: "Sil", tone: "danger", run: deleteGuide.bind(null, g.id as string), confirm: { title: "Rehber başlığı silinsin mi?", text: `"${g.title}" kalıcı olarak silinecek.` } }]} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
