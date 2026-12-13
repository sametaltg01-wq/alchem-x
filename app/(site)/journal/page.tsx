import type { Metadata } from "next";
import { JournalIndex } from "@/components/site/JournalList";
import { getArticleCategories, getArticles } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Journal",
  description: "ALCHEMIX Journal: parfüm kültürü, koku hikâyeleri ve atölyeden notlar.",
};

export default async function JournalPage() {
  const [articles, categories] = await Promise.all([getArticles(), getArticleCategories()]);
  return <JournalIndex articles={articles} categories={categories} />;
}
