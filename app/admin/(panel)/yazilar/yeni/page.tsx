import { ArticleForm } from "@/components/admin/forms/ArticleForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Yeni yazı" };

export default async function NewArticle() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("article_categories").select("id, name").order("sort_order");
  return (
    <>
      <PageHeader title="Yeni yazı" />
      <ArticleForm categories={(data ?? []) as { id: string; name: string }[]}
        initial={{ title: "", slug: "", categoryId: "", coverImage: "", summary: "", content: "", publishedAt: "", seoTitle: "", seoDescription: "", status: "draft" }} />
    </>
  );
}
