import { familyOptions, genderOptions, seasonOptions } from "@/lib/filters";
import { SLUG_RE } from "@/lib/slug";
import type { ArticleInput, CollectionInput, GuideInput, PerfumeInput, SettingsInput } from "./types";
import { RATING_KEYS, ratingLabels } from "./types";

export interface Validation { errors: Record<string, string>; publishMissing: string[] }
const empty = (): Validation => ({ errors: {}, publishMissing: [] });
const blank = (s: string) => s.trim() === "";

function checkSlug(v: Validation, slug: string, key = "slug") {
  if (blank(slug)) v.errors[key] = "Adres (slug) zorunlu.";
  else if (!SLUG_RE.test(slug)) v.errors[key] = "Yalnızca küçük harf, rakam ve tire kullanın (ör. old-fashioned).";
}

export function validatePerfume(i: PerfumeInput): Validation {
  const v = empty();
  if (blank(i.name)) v.errors.name = "Parfüm adı zorunlu.";
  else if (i.name.length > 120) v.errors.name = "Parfüm adı en fazla 120 karakter olabilir.";
  checkSlug(v, i.slug);
  if (i.gender && !genderOptions.includes(i.gender)) v.errors.gender = "Geçersiz cinsiyet.";
  if (i.family.some((f) => !familyOptions.includes(f))) v.errors.family = "Geçersiz koku ailesi.";
  if (i.seasons.some((s) => !seasonOptions.includes(s))) v.errors.seasons = "Geçersiz mevsim.";
  for (const k of RATING_KEYS) {
    const raw = i.ratings[k].trim();
    if (raw !== "" && !(/^\d+$/.test(raw) && Number(raw) >= 0 && Number(raw) <= 10)) {
      v.errors[`rating_${k}`] = `${ratingLabels[k]} 0 ile 10 arasında bir tam sayı olmalı.`;
    }
  }
  i.extraRatings.forEach((r, idx) => {
    const raw = r.value.trim();
    if (blank(r.label)) v.errors[`extra_${idx}`] = "Ek puanın adı zorunlu.";
    else if (!(/^\d+$/.test(raw) && Number(raw) >= 0 && Number(raw) <= 10)) v.errors[`extra_${idx}`] = "Ek puan 0 ile 10 arasında olmalı.";
  });

  if (i.status === "published") {
    const need: [boolean, string][] = [
      [!blank(i.collectionId), "Koleksiyon"],
      [!blank(i.mainImage), "Ana fotoğraf"],
      [!!i.gender, "Cinsiyet"],
      [i.family.length > 0, "Koku ailesi"],
      [i.seasons.length > 0, "Mevsim"],
      [!blank(i.tagline), "Kısa tanıtım"],
      [
        i.hasPyramid
          ? i.notes.top.length + i.notes.heart.length + i.notes.base.length > 0
          : i.accords.length > 0,
        i.hasPyramid ? "Koku notaları" : "Akorlar",
      ],
    ];
    v.publishMissing = need.filter(([ok]) => !ok).map(([, label]) => label);
  }
  return v;
}

export function validateCollection(i: CollectionInput): Validation {
  const v = empty();
  if (blank(i.name)) v.errors.name = "Koleksiyon adı zorunlu.";
  checkSlug(v, i.slug);
  return v;
}

export function validateArticle(i: ArticleInput): Validation {
  const v = empty();
  if (blank(i.title)) v.errors.title = "Başlık zorunlu.";
  checkSlug(v, i.slug);
  if (i.seoTitle.length > 70) v.errors.seoTitle = "SEO başlığı en fazla 70 karakter olmalı.";
  if (i.seoDescription.length > 170) v.errors.seoDescription = "SEO açıklaması en fazla 170 karakter olmalı.";
  if (i.status === "published") {
    const need: [boolean, string][] = [
      [!blank(i.categoryId), "Kategori"],
      [!blank(i.content), "İçerik"],
      [!blank(i.summary), "Özet"],
      [!blank(i.coverImage), "Kapak fotoğrafı"],
      [!blank(i.publishedAt) && !Number.isNaN(new Date(i.publishedAt).getTime()), "Yayın tarihi"],
    ];
    v.publishMissing = need.filter(([ok]) => !ok).map(([, l]) => l);
  }
  return v;
}

export function validateGuide(i: GuideInput): Validation {
  const v = empty();
  if (blank(i.title)) v.errors.title = "Başlık zorunlu.";
  checkSlug(v, i.slug);
  if (i.sortOrder.trim() !== "" && !/^-?\d+$/.test(i.sortOrder.trim())) v.errors.sortOrder = "Sıra bir tam sayı olmalı.";
  if (i.status === "published" && blank(i.body)) v.publishMissing = ["İçerik"];
  return v;
}

export function validateSettings(i: SettingsInput): Validation {
  const v = empty();
  if (i.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email.trim())) v.errors.email = "Geçerli bir e-posta adresi girin.";
  if (i.seoTitle.length > 70) v.errors.seoTitle = "SEO başlığı en fazla 70 karakter olmalı.";
  if (i.seoDescription.length > 170) v.errors.seoDescription = "SEO açıklaması en fazla 170 karakter olmalı.";
  return v;
}

/** Rehber metin biçimi: "## Başlık" satırı yeni bölüm açar, boş satırla ayrılan paragraflar o bölüme eklenir. */
export function parseSections(text: string): { heading?: string; body: string[] }[] {
  const out: { heading?: string; body: string[] }[] = [];
  for (const block of text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)) {
    if (block.startsWith("## ")) {
      const [first, ...rest] = block.split("\n");
      out.push({ heading: first.slice(3).trim(), body: rest.join("\n").trim() ? [rest.join("\n").trim()] : [] });
    } else {
      if (out.length === 0) out.push({ body: [] });
      out[out.length - 1].body.push(block);
    }
  }
  return out;
}
export function serializeSections(sections: { heading?: string; body: string[] }[]): string {
  return sections
    .map((s) => [s.heading ? `## ${s.heading}` : "", ...s.body].filter(Boolean).join("\n\n"))
    .join("\n\n");
}
