import type { GuideArticle, GuideSection } from "@/lib/data/guide";
import type {
  Article, Collection, DayNight, Gender, Perfume, Season, SiteSettings,
} from "@/lib/types";

type Nested<T> = T | T[] | null;
const one = <T,>(v: Nested<T>): T | null => (Array.isArray(v) ? v[0] ?? null : v);

export interface PerfumeRow {
  id: string; name: string; slug: string; tagline: string; description: string; story: string;
  inspiration: string; nose_note: string; gender: string | null; volume: string | null;
  fragrance_family: string[]; has_pyramid: boolean;
  sweetness: number | null; freshness: number | null; woodiness: number | null;
  intensity: number | null; longevity: number | null; projection: number | null;
  extra_ratings: { label: string; value: number }[];
  season: string[]; occasion: string[];
  main_image: string | null; gallery_images: string[];
  is_limited: boolean; is_featured: boolean; status: "draft" | "published"; created_at: string;
  collection: Nested<{ slug: string }>;
  perfume_notes: { layer: "top" | "heart" | "base"; position: number; note: Nested<{ name: string }> }[];
  perfume_accords: { name: string; position: number }[];
}

export const PERFUME_SELECT =
  "*, collection:collections(slug), perfume_notes(layer, position, note:notes(name)), perfume_accords(name, position)";

export function mapPerfume(r: PerfumeRow): Perfume {
  const layer = (l: "top" | "heart" | "base") =>
    (r.perfume_notes ?? [])
      .filter((n) => n.layer === l)
      .sort((a, b) => a.position - b.position)
      .map((n) => one(n.note)?.name)
      .filter((x): x is string => !!x);
  return {
    id: r.id, slug: r.slug, name: r.name,
    collectionSlug: one(r.collection)?.slug ?? "",
    tagline: r.tagline, description: r.description, story: r.story, inspiration: r.inspiration,
    gender: (r.gender as Gender | null) ?? null,
    volume: r.volume,
    family: r.fragrance_family ?? [],
    hasPyramid: r.has_pyramid,
    topNotes: layer("top"), heartNotes: layer("heart"), baseNotes: layer("base"),
    accords: [...(r.perfume_accords ?? [])].sort((a, b) => a.position - b.position).map((a) => a.name),
    ratings: {
      intensity: r.intensity, longevity: r.longevity, projection: r.projection,
      sweetness: r.sweetness, freshness: r.freshness, woodiness: r.woodiness,
    },
    extraRatings: Array.isArray(r.extra_ratings) ? r.extra_ratings : [],
    seasons: (r.season ?? []) as Season[],
    occasion: (r.occasion ?? []) as DayNight[],
    noseNote: r.nose_note,
    mainImage: r.main_image, galleryImages: r.gallery_images ?? [],
    isFeatured: r.is_featured, isLimited: r.is_limited,
    status: r.status, createdAt: r.created_at,
  };
}

export interface CollectionRow {
  slug: string; name: string; description: string; cover_image: string | null;
}
export const mapCollection = (r: CollectionRow): Collection => ({
  slug: r.slug, name: r.name, description: r.description, coverImage: r.cover_image,
});

export interface ArticleRow {
  id: string; slug: string; title: string; cover_image: string | null; summary: string; content: string;
  seo_title: string; seo_description: string; status: "draft" | "published";
  published_at: string | null; created_at: string;
  category: Nested<{ slug: string }>;
}
export const ARTICLE_SELECT = "*, category:article_categories(slug)";
export const mapArticle = (r: ArticleRow): Article => ({
  id: r.id, slug: r.slug, title: r.title, coverImage: r.cover_image,
  categorySlug: one(r.category)?.slug ?? "",
  summary: r.summary, content: r.content,
  publishedAt: r.published_at ?? r.created_at,
  seoTitle: r.seo_title, seoDescription: r.seo_description, status: r.status,
});

export interface GuideRow {
  slug: string; title: string; summary: string; image: string | null;
  sections: GuideSection[]; status: "draft" | "published";
}
export const mapGuide = (r: GuideRow): GuideArticle => ({
  slug: r.slug, title: r.title, summary: r.summary, image: r.image,
  sections: Array.isArray(r.sections) ? r.sections : [], status: r.status,
});

export function mapSettings(rows: { key: string; value: unknown }[]): SiteSettings {
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const c = (get("contact") ?? {}) as Record<string, unknown>;
  const rec = (k: string) => (get(k) ?? {}) as Record<string, unknown>;
  const b = rec("brand"), h = rec("home"), f = rec("footer"), q = rec("seo");
  return {
    about: str(get("about")),
    designPhilosophy: str(get("design_philosophy")),
    contact: { address: str(c.address), phone: str(c.phone), email: str(c.email) },
    brand: { logoUrl: str(b.logo), mottoLine1: str(b.motto1), mottoLine2: str(b.motto2) },
    heroImage: str(h.hero_image),
    footerText: str(f.text),
    seo: { title: str(q.title), description: str(q.description), ogImage: str(q.og_image) },
  };
}
