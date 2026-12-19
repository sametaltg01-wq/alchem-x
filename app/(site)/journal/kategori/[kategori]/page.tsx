import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalIndex } from "@/components/site/JournalList";
import { getArticleCategories, getArticles } from "@/lib/queries";
export const dynamic = 'force-dynamic';
export async function generateStaticParams() {
  return (await getArticleCategories()).map((c) => ({ kategori: c.slug }));
}

export async function generateMetadata({ params }: { params: { kategori: string } }): Promise<Metadata> {
  const cat = (await getArticleCategories()).find((c) => c.slug === params.kategori);
  return cat ? { title: `${cat.name} | Journal` } : {};
}

export default async function JournalCategoryPage({ params }: { params: { kategori: string } }) {
  const categories = await getArticleCategories();
  if (!categories.some((c) => c.slug === params.kategori)) notFound();
  const articles = await getArticles(params.kategori);
  return <JournalIndex articles={articles} categories={categories} active={params.kategori} />;
}
