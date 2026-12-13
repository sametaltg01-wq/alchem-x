import type { DayNight, Gender, Season } from "@/lib/types";

export type ActionResult =
  | { ok: true; id?: string; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export const RATING_KEYS = ["sweetness", "freshness", "woodiness", "intensity", "longevity", "projection"] as const;
export type RatingKey = (typeof RATING_KEYS)[number];
export const ratingLabels: Record<RatingKey, string> = {
  sweetness: "Tatlılık", freshness: "Ferahlık", woodiness: "Odunsuluk",
  intensity: "Yoğunluk", longevity: "Kalıcılık", projection: "Yayılım",
};

export interface PerfumeInput {
  id?: string;
  name: string; slug: string; collectionId: string;
  tagline: string; description: string; story: string; inspiration: string; noseNote: string;
  gender: "" | Gender; volume: string; family: string[];
  hasPyramid: boolean;
  notes: { top: string[]; heart: string[]; base: string[] };
  accords: string[];
  ratings: Record<RatingKey, string>;
  extraRatings: { label: string; value: string }[];
  seasons: Season[]; occasion: DayNight[];
  mainImage: string; galleryImages: string[];
  isLimited: boolean; isFeatured: boolean;
  status: "draft" | "published";
}

export interface CollectionInput { id?: string; name: string; slug: string; description: string; coverImage: string }

export interface ArticleInput {
  id?: string; title: string; slug: string; categoryId: string; coverImage: string;
  summary: string; content: string;
  /** <input type="datetime-local"> değeri, yerel saat (örn. 2026-12-07T14:30) */
  publishedAt: string;
  seoTitle: string; seoDescription: string;
  status: "draft" | "published";
}

export interface GuideInput {
  id?: string; title: string; slug: string; summary: string; image: string;
  body: string; sortOrder: string; status: "draft" | "published";
}

export interface SettingsInput {
  logo: string; motto1: string; motto2: string; heroImage: string;
  about: string; designPhilosophy: string;
  address: string; phone: string; email: string;
  footerText: string;
  seoTitle: string; seoDescription: string; seoOgImage: string;
}
