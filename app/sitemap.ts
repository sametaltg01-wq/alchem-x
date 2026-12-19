import type { MetadataRoute } from "next";
import {
  getAllPerfumes, getArticleCategories, getArticles, getCollections, getGuideArticles,
} from "@/lib/queries";
import { abs } from "@/lib/seo";

// Her istekte güncel veriden üretilir (veri 60 sn önbellekli ve panelden anında geçersiz kılınır).
export const dynamic = "force-dynamic";

/** Yalnızca yayınlanmış içerik listelenir (veri katmanı taslakları zaten döndürmez). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [perfumes, collections, articles, categories, guide] = await Promise.all([
    getAllPerfumes(), getCollections(), getArticles(), getArticleCategories(), getGuideArticles(),
  ]);
  const staticPages = ["/", "/parfumler", "/koleksiyonlar", "/koku-rehberi", "/journal", "/hakkimizda", "/iletisim"];
  return [
    ...staticPages.map((p) => ({ url: abs(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...perfumes.map((p) => ({ url: abs(`/parfumler/${p.slug}`), lastModified: p.createdAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...collections.map((c) => ({ url: abs(`/koleksiyonlar/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...guide.map((g) => ({ url: abs(`/koku-rehberi/${g.slug}`), changeFrequency: "yearly" as const, priority: 0.5 })),
    ...categories.map((c) => ({ url: abs(`/journal/kategori/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...articles.map((a) => ({ url: abs(`/journal/${a.slug}`), lastModified: a.publishedAt, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
