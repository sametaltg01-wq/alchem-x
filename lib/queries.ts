import { collections as seedCollections, perfumes as seedPerfumes } from "@/lib/data/seed";
import { guideArticles as seedGuide, type GuideArticle } from "@/lib/data/guide";
import { articleCategories as seedCategories, articles as seedArticles } from "@/lib/data/journal";
import { settings as seedSettings } from "@/lib/data/settings";
import {
  ARTICLE_SELECT, PERFUME_SELECT, mapArticle, mapCollection, mapGuide, mapPerfume, mapSettings,
  type ArticleRow, type CollectionRow, type GuideRow, type PerfumeRow,
} from "@/lib/db/mappers";
import { resolveDataSource } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Article, ArticleCategory, Collection, Perfume, SiteSettings } from "@/lib/types";

/**
 * Sayfaların tek veri kapısı. Supabase varsa oradan (RLS yalnızca yayınlanmış içeriği
 * döndürür), yoksa kurallara göre örnek veriden okur (bkz. lib/supabase/env.ts).
 * Supabase hatası yutulmaz: fırlatılır ve app/error.tsx gösterilir.
 */
function check<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`Supabase okuma hatası (${what}): ${res.error.message}`);
  return res.data as T;
}

async function loadPerfumes(): Promise<Perfume[]> {
  if (resolveDataSource() === "seed") return seedPerfumes.filter((p) => p.status === "published");
  const res = await createPublicClient()
    .from("perfumes").select(PERFUME_SELECT).eq("status", "published").order("sort_order").order("created_at");
  return (check(res, "perfumes") as unknown as PerfumeRow[]).map(mapPerfume);
}

export async function getAllPerfumes(): Promise<Perfume[]> {
  return loadPerfumes();
}
export async function getFeaturedPerfumes(): Promise<Perfume[]> {
  return (await loadPerfumes()).filter((p) => p.isFeatured);
}
export async function getNewestPerfumes(limit = 4): Promise<Perfume[]> {
  return [...(await loadPerfumes())]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
    .slice(0, limit);
}
export async function getPerfumeBySlug(slug: string): Promise<Perfume | undefined> {
  return (await loadPerfumes()).find((p) => p.slug === slug);
}
export async function getPerfumesByCollection(slug: string): Promise<Perfume[]> {
  return (await loadPerfumes()).filter((p) => p.collectionSlug === slug);
}
export async function countPerfumesInCollection(slug: string): Promise<number> {
  return (await getPerfumesByCollection(slug)).length;
}

export async function getCollections(): Promise<Collection[]> {
  if (resolveDataSource() === "seed") return seedCollections;
  const res = await createPublicClient().from("collections").select("*").order("sort_order");
  return (check(res, "collections") as unknown as CollectionRow[]).map(mapCollection);
}
export async function getCollectionBySlug(slug: string): Promise<Collection | undefined> {
  return (await getCollections()).find((c) => c.slug === slug);
}

export async function getArticleCategories(): Promise<ArticleCategory[]> {
  if (resolveDataSource() === "seed") return seedCategories;
  const res = await createPublicClient().from("article_categories").select("slug, name").order("sort_order");
  return check(res, "article_categories") as unknown as ArticleCategory[];
}
async function loadArticles(): Promise<Article[]> {
  if (resolveDataSource() === "seed") {
    return seedArticles.filter((a) => a.status === "published" && new Date(a.publishedAt).getTime() <= Date.now());
  }
  const res = await createPublicClient()
    .from("articles").select(ARTICLE_SELECT).order("published_at", { ascending: false });
  return (check(res, "articles") as unknown as ArticleRow[]).map(mapArticle);
}
export async function getArticles(categorySlug?: string): Promise<Article[]> {
  const list = (await loadArticles()).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return categorySlug ? list.filter((a) => a.categorySlug === categorySlug) : list;
}
export async function getArticle(slug: string): Promise<Article | undefined> {
  return (await loadArticles()).find((a) => a.slug === slug);
}

async function loadGuide(): Promise<GuideArticle[]> {
  if (resolveDataSource() === "seed") return seedGuide.filter((a) => a.status === "published");
  const res = await createPublicClient().from("guide_articles").select("*").order("sort_order");
  return (check(res, "guide_articles") as unknown as GuideRow[]).map(mapGuide);
}
export async function getGuideArticles(): Promise<GuideArticle[]> {
  return loadGuide();
}
export async function getGuideArticle(slug: string): Promise<GuideArticle | undefined> {
  return (await loadGuide()).find((a) => a.slug === slug);
}

export async function getSettings(): Promise<SiteSettings> {
  if (resolveDataSource() === "seed") return seedSettings;
  const res = await createPublicClient().from("site_settings").select("key, value");
  return mapSettings(check(res, "site_settings") as unknown as { key: string; value: unknown }[]);
}
