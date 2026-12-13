import Link from "next/link";
import { BarChart, RankList } from "@/components/admin/BarChart";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { bucketLabel, periodNames, type AnalyticsSummary } from "@/lib/admin/analytics";

export const metadata = { title: "İstatistikler" };

export default async function StatsPage({ searchParams }: { searchParams: { donem?: string } }) {
  const { supabase } = await requireAdmin();
  const period = searchParams.donem === "weekly" || searchParams.donem === "monthly" ? searchParams.donem : "daily";
  const { data, error } = await supabase.rpc("admin_analytics", { p_period: period });
  if (error) throw new Error(`İstatistikler alınamadı: ${error.message}`);
  const a = data as AnalyticsSummary;
  const pts = (k: keyof AnalyticsSummary["series"][number]) =>
    a.series.map((s) => ({ label: bucketLabel(s.bucket, a.period), value: s[k] as number }));

  const cards: [string, number][] = [
    ["Sayfa görüntüleme", a.totals.page_view], ["Parfüm görüntüleme", a.totals.perfume_view],
    ["Koleksiyon görüntüleme", a.totals.collection_view], ["Blog görüntüleme", a.totals.article_view],
    ["Favoriye ekleme", a.totals.favorite_add], ["Karşılaştırmaya ekleme", a.totals.compare_add],
  ];
  return (
    <>
      <PageHeader title="İstatistikler" />
      <nav aria-label="Dönem" className="mb-8 flex flex-wrap gap-2">
        {(["daily", "weekly", "monthly"] as const).map((p) => (
          <Link key={p} href={`/admin/istatistik?donem=${p}`} aria-current={p === a.period ? "page" : undefined}
            className={`a-btn a-btn-sm ${p === a.period ? "" : "a-btn-ghost"}`}>{periodNames[p]}</Link>
        ))}
      </nav>

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map(([label, n]) => (
          <li key={label} className="a-card !p-4"><p className="display text-4xl">{n}</p><p className="mt-1 text-[0.8rem] font-light text-stone">{label}</p></li>
        ))}
      </ul>
      <p className="mt-3 text-[0.8rem] font-light text-stone">Başlangıçtan beri toplam sayfa görüntüleme: {a.totals.page_view_all_time}</p>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="a-card"><h2 className="display text-2xl">Sayfa görüntüleme</h2><BarChart title="Sayfa görüntüleme" data={pts("page_view")} /></section>
        <section className="a-card"><h2 className="display text-2xl">Parfüm görüntüleme</h2><BarChart title="Parfüm görüntüleme" data={pts("perfume_view")} /></section>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <RankList title="En çok ziyaret edilen sayfalar" rows={a.topPages} empty="Bu dönemde veri yok." />
        <RankList title="En çok incelenen parfümler" rows={a.topPerfumes} empty="Bu dönemde veri yok." />
        <RankList title="En popüler koleksiyonlar" rows={a.topCollections} empty="Bu dönemde veri yok." />
        <RankList title="En çok okunan yazılar" rows={a.topArticles} empty="Bu dönemde veri yok." />
      </div>
      <p className="mt-8 max-w-2xl text-[0.82rem] font-light text-stone">
        Gizlilik: IP adresi, çerez ve kimlik saklanmaz. Botlar, &quot;Do Not Track&quot; gönderen tarayıcılar ve sizin yönetici gezintiniz sayılmaz.
        Aynı ziyaretçinin aynı sayfayı 30 dakika içinde tekrar açması tek sayılır. Saatler Türkiye saatine göredir.
      </p>
    </>
  );
}
