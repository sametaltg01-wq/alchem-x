"use server";

import { adminAction, dbErrorMessage, fail, refreshSite } from "../auth";
import type { ActionResult, ArticleInput } from "../types";
import { validateArticle } from "../validate";

export async function saveArticle(input: ArticleInput): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const v = validateArticle(input);
    if (Object.keys(v.errors).length) return fail("Formda düzeltilmesi gereken alanlar var.", v.errors);
    if (v.publishMissing.length) {
      return fail(`Yayınlamak için şu alanlar zorunlu: ${v.publishMissing.join(", ")}. Taslak olarak kaydedebilirsiniz.`);
    }
    const published = input.publishedAt.trim() ? new Date(input.publishedAt) : null;
    const row = {
      title: input.title.trim(), slug: input.slug.trim(),
      category_id: input.categoryId || null,
      cover_image: input.coverImage.trim() || null,
      summary: input.summary.trim(), content: input.content.trim(),
      seo_title: input.seoTitle.trim(), seo_description: input.seoDescription.trim(),
      status: input.status,
      published_at: published && !Number.isNaN(published.getTime()) ? published.toISOString() : null,
    };
    const dupe = { slug: "Bu adres başka bir yazıda kullanılıyor." };
    if (input.id) {
      const { data, error } = await supabase.from("articles").update(row).eq("id", input.id).select("id");
      if (error) return fail(dbErrorMessage(error), error.code === "23505" ? dupe : undefined);
      if (!data?.length) return fail("Yazı bulunamadı.");
      refreshSite();
      return { ok: true, id: input.id, message: input.status === "published" ? "Yazı yayında." : "Taslak kaydedildi." };
    }
    const { data, error } = await supabase.from("articles").insert(row).select("id").single();
    if (error) return fail(dbErrorMessage(error), error.code === "23505" ? dupe : undefined);
    refreshSite();
    return { ok: true, id: data.id as string, message: input.status === "published" ? "Yazı yayında." : "Taslak kaydedildi." };
  });
}

export async function deleteArticle(id: string): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data, error } = await supabase.from("articles").delete().eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Yazı silinemedi.");
    refreshSite();
    return { ok: true, message: "Yazı silindi." };
  });
}

export async function unpublishArticle(id: string): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data, error } = await supabase.from("articles").update({ status: "draft" }).eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Yazı güncellenemedi.");
    refreshSite();
    return { ok: true, message: "Yazı yayından kaldırıldı (taslak)." };
  });
}
