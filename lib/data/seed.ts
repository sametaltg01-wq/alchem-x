import type { Collection, Perfume } from "@/lib/types";

/**
 * GEÇİCİ VERİ KATMANI (Aşama 2–5). Aşama 6'da Supabase ile değiştirilecek.
 * Sayfalar veriyi yalnızca lib/queries.ts üzerinden okur.
 *
 * Notalar, koku aileleri, puanlar, mevsim, hikâye ve metinler BİLEREK boştur:
 * marka sahibi bunları yönetim panelinden girecek. Burada yalnızca ad,
 * fotoğraf ve koleksiyon bilgisi vardır.
 */

export const collections: Collection[] = [
  {
    slug: "cocktail-collection",
    name: "Cocktail Collection",
    description: "",
    coverImage: "/images/atolye-sise.webp",
  },
  {
    slug: "reform-collection",
    name: "Reform Collection",
    description: "",
    coverImage: null,
  },
];

const mk = (
  id: string,
  slug: string,
  name: string,
  mainImage: string | null,
  isFeatured = false
): Perfume => ({
  id, slug, name,
  collectionSlug: "cocktail-collection",
  tagline: "", description: "", story: "", inspiration: "",
  gender: null, volume: null, family: [],
  hasPyramid: true,
  topNotes: [], heartNotes: [], baseNotes: [], accords: [],
  ratings: { intensity: null, longevity: null, projection: null, sweetness: null, freshness: null, woodiness: null },
  extraRatings: [],
  seasons: [], occasion: [],
  noseNote: "",
  mainImage, galleryImages: [],
  isFeatured, isLimited: false,
  status: "published",
  createdAt: `2026-12-0${id.slice(1)}`,
});

export const perfumes: Perfume[] = [
  mk("p1", "old-fashioned", "Old Fashioned", "/images/old-fashioned.webp", true),
  mk("p2", "espresso-martini", "Espresso Martini", "/images/espresso-martini.webp", true),
  mk("p3", "pina-colada", "Piña Colada", "/images/pina-colada.webp", true),
  mk("p4", "negroni", "Negroni", "/images/negroni.webp"),
  mk("p5", "martini", "Martini", "/images/martini.webp"),
  mk("p6", "aperol-spritz", "Aperol Spritz", "/images/aperol-spritz.webp"),
  mk("p7", "mojito", "Mojito", null),
  mk("p8", "gin-and-tonic", "Gin and Tonic", null),
];
