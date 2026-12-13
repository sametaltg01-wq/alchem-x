import Link from "next/link";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/format";
import type { AnalyticsSummary } from "@/lib/admin/analytics";
import { RankList } from "@/components/admin/BarChart";

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const count = async (table: string, status?: string) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (status) q = q.eq("status", status);
    const { count: c, error } = await q;
    if (error) throw new Error(`Sayım alınamadı (${table}): ${error.message}`);
    return c ?? 0;
  };
  const [perfumes, published, drafts, collections, articles] = await Promise.all([
    count("perfumes"), count("perfumes", "published"), count("perfumes", "draft"), count("collections"), count("articles"),
  ]);
  const [{ data: recentP }, { data: recentA }] = await Promise.all([
    supabase.from("perfumes").select("id, name, status, updated_at").order("updated_at", { ascending: false }).limit(5),
    supabase.from("articles").select("id, title, status, updated_at").order("updated_at", { ascending: false }).limit(5),
  ]);

  const { data: an, error: anErr } = await supabase.rpc("admin_analytics", { p_period: "daily" });
  const stat = anErr ? null : (an as AnalyticsSummary);

  const stats = [
    ["Toplam parfüm", perfumes], ["Yayındaki parfüm", published], ["Taslak parfüm", drafts],
    ["Koleksiyon", collections], ["Blog yazısı", articles],
    ...(stat ? ([["Ziyaret (30 gün)", stat.totals.page_view]] as const) : []),
  ] as const;

  return (
    <>
      <PageHeader title="Genel bakış" />
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(([label, n]) => (
          <li key={label} className="a-card !p-5">
            <p className="display text-5xl">{n}</p>
            <p className="mt-1 text-[0.85rem] font-light text-stone">{label}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {[
          { title: "Son güncellenen parfümler", rows: recentP, href: (id: string) => `/admin/parfumler/${id}`, label: (r: Record<string, unknown>) => r.name as string },
          { title: "Son güncellenen yazılar", rows: recentA, href: (id: string) => `/admin/yazilar/${id}`, label: (r: Record<string, unknown>) => r.title as string },
        ].map((b) => (
          <section key={b.title}>
            <h2 className="display text-3xl">{b.title}</h2>
            <ul className="mt-4 border-t border-ink/15">
              {(b.rows ?? []).length === 0 && <li className="py-4 font-light text-stone">Henüz kayıt yok.</li>}
              {(b.rows ?? []).map((r) => (
                <li key={r.id as string} className="flex items-center justify-between gap-4 border-b border-ink/15 py-3">
                  <Link href={b.href(r.id as string)} className="hover:text-gold">{b.label(r)}</Link>
                  <span className="flex items-center gap-3 text-[0.8rem] text-stone">
                    {formatDate(r.updated_at as string)} <StatusBadge status={r.status as "draft" | "published"} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {stat ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <RankList title="En çok görüntülenen parfümler (30 gün)" rows={stat.topPerfumes.slice(0, 5)} empty="Henüz veri yok." />
          <RankList title="En popüler koleksiyonlar (30 gün)" rows={stat.topCollections.slice(0, 5)} empty="Henüz veri yok." />
        </div>
      ) : (
        <p role="alert" className="mt-10 border border-gold px-4 py-3 text-[0.88rem]">İstatistikler alınamadı: 005_analytics.sql çalıştırılmış mı? ({anErr?.message})</p>
      )}
      <p className="mt-6 text-[0.85rem]"><Link href="/admin/istatistik" className="underline-link">Tüm istatistikler</Link></p>
    </>
  );
}
