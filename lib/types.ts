export type Gender = "Kadın" | "Erkek" | "Unisex";
export type Season = "İlkbahar" | "Yaz" | "Sonbahar" | "Kış";
export type DayNight = "Gündüz" | "Gece";

export interface Ratings {
  intensity: number | null;
  longevity: number | null;
  projection: number | null;
  sweetness: number | null;
  freshness: number | null;
  woodiness: number | null;
}

export interface Perfume {
  id: string;
  slug: string;
  name: string;
  collectionSlug: string;
  /** Kısa tanıtım (galeri kartı). Boş olabilir. */
  tagline: string;
  /** Koku karakteri */
  description: string;
  story: string;
  inspiration: string;
  gender: Gender | null;
  /** Hacim, örn. "50 ml". Girilmediyse null. */
  volume: string | null;
  family: string[];
  /** Piramidi olmayan parfümlerde akor listesi kullanılır */
  hasPyramid: boolean;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  accords: string[];
  /** 0–10. Girilmemiş değerler null kalır, uydurulmaz. */
  ratings: Ratings;
  extraRatings: { label: string; value: number }[];
  seasons: Season[];
  occasion: DayNight[];
  /** Burun Notası: parfümörün kişisel yorumu */
  noseNote: string;
  mainImage: string | null;
  galleryImages: string[];
  isFeatured: boolean;
  isLimited: boolean;
  status: "published" | "draft";
  createdAt: string;
}

export interface Collection {
  slug: string;
  name: string;
  description: string;
  coverImage: string | null;
}

export interface ArticleCategory { slug: string; name: string }

export interface Article {
  id: string;
  slug: string;
  title: string;
  coverImage: string | null;
  categorySlug: string;
  summary: string;
  /** Paragraflar boş satırla ayrılır; "## " ile başlayan satır alt başlıktır. */
  content: string;
  publishedAt: string; // ISO tarih
  seoTitle: string;
  seoDescription: string;
  status: "published" | "draft";
}

export interface SiteSettings {
  about: string;
  designPhilosophy: string;
  contact: { address: string; phone: string; email: string };
  brand: { logoUrl: string; mottoLine1: string; mottoLine2: string };
  heroImage: string;
  footerText: string;
  seo: { title: string; description: string; ogImage: string };
}
