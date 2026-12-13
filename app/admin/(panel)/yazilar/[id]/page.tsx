import { notFound } from "next/navigation";
import { ArticleForm } from "@/components/admin/forms/ArticleForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Yazıyı düzenle" };

export default async function EditArticle({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data: a, error }, { data: cats }] = await Promise.all([
    supabase.from("articles").select("*").eq("id", params.id).maybeSingle(),
    supabase.from("article_categories").select("id, name").order("sort_order"),
  ]);
  if (error) throw new Error(`Yazı alınamadı: ${error.message}`);
  if (!a) notFound();
  return (
    <>
      <PageHeader title={a.title as string} />
      <ArticleForm categories={(cats ?? []) as { id: string; name: string }[]} initial={{
        id: a.id as string, title: a.title as string, slug: a.slug as string, categoryId: (a.category_id as string) ?? "",
        coverImage: (a.cover_image as string) ?? "", summary: a.summary as string, content: a.content as string,
        publishedAt: (a.published_at as string) ?? "", seoTitle: a.seo_title as string, seoDescription: a.seo_description as string,
        status: a.status as "draft" | "published",
      }} />
    </>
  );
}
