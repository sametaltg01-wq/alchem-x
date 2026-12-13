import Link from "next/link";
import { ActionButtons } from "@/components/admin/ActionButtons";
import { EmptyState, Flash, PageHeader, StatusBadge } from "@/components/admin/ui";
import { deleteArticle, unpublishArticle } from "@/lib/admin/actions/articles";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Journal yazıları" };

export default async function ArticlesAdmin({ searchParams }: { searchParams: { ok?: string } }) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("articles").select("id, title, slug, status, published_at, category:article_categories(name)").order("created_at", { ascending: false });
  if (error) throw new Error(`Yazılar alınamadı: ${error.message}`);
  const cat = (v: unknown) => { const x = v as { name: string } | { name: string }[] | null; return (Array.isArray(x) ? x[0]?.name : x?.name) ?? "Kategorisiz"; };
  return (
    <>
      <PageHeader title="Journal yazıları"><Link href="/admin/yazilar/yeni" className="a-btn a-btn-gold">Yeni yazı</Link></PageHeader>
      <Flash ok={searchParams.ok} />
      {(data ?? []).length === 0 ? <EmptyState text="Henüz yazı yok." /> : (
        <ul className="border-t border-ink/15">
          {(data ?? []).map((a) => {
            const id = a.id as string, pub = a.status === "published";
            const scheduled = pub && a.published_at && new Date(a.published_at as string) > new Date();
            return (
              <li key={id} className="grid gap-4 border-b border-ink/15 py-5 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <Link href={`/admin/yazilar/${id}`} className="display text-3xl hover:text-gold">{a.title as string}</Link>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-[0.82rem] font-light text-stone">
                    {cat(a.category)} <StatusBadge status={a.status as "draft" | "published"} />
                    {a.published_at && <span>{formatDate(a.published_at as string)}</span>}
                    {scheduled && <span className="a-badge border-gold text-ink">Zamanlanmış</span>}
                  </p>
                </div>
                <div className="flex flex-col gap-2 md:items-end">
                  <Link href={`/admin/yazilar/${id}`} className="a-btn a-btn-ghost a-btn-sm">Düzenle</Link>
                  <ActionButtons items={[
                    ...(pub ? [{ label: "Taslağa al", run: unpublishArticle.bind(null, id) }] : []),
                    { label: "Sil", tone: "danger" as const, run: deleteArticle.bind(null, id), confirm: { title: "Yazı silinsin mi?", text: `"${a.title}" kalıcı olarak silinecek.` } },
                  ]} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
