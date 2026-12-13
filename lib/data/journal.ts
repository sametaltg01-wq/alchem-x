import type { Article, ArticleCategory } from "@/lib/types";

export const articleCategories: ArticleCategory[] = [
  { slug: "fragrance-notes", name: "Fragrance Notes" },
  { slug: "the-art-of-perfumery", name: "The Art of Perfumery" },
  { slug: "olfactory-stories", name: "Olfactory Stories" },
  { slug: "behind-alchemix", name: "Behind Alchemix" },
  { slug: "fragrance-guide", name: "Fragrance Guide" },
];

/** GEÇİCİ: Aşama 6'da articles tablosuna taşınır. Yazılar yönetim panelinden eklenecek. */
export const articles: Article[] = [];
