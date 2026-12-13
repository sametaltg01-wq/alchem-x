"use server";

import { adminAction, dbErrorMessage, fail, refreshSite } from "../auth";
import type { ActionResult, GuideInput } from "../types";
import { parseSections, validateGuide } from "../validate";

export async function saveGuide(input: GuideInput): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const v = validateGuide(input);
    if (Object.keys(v.errors).length) return fail("Formda düzeltilmesi gereken alanlar var.", v.errors);
    if (v.publishMissing.length) return fail(`Yayınlamak için şu alanlar zorunlu: ${v.publishMissing.join(", ")}.`);
    const row = {
      title: input.title.trim(), slug: input.slug.trim(), summary: input.summary.trim(),
      image: input.image.trim() || null, sections: parseSections(input.body),
      status: input.status, sort_order: input.sortOrder.trim() ? Number(input.sortOrder) : 0,
    };
    const dupe = { slug: "Bu adres başka bir rehber başlığında kullanılıyor." };
    if (input.id) {
      const { data, error } = await supabase.from("guide_articles").update(row).eq("id", input.id).select("id");
      if (error) return fail(dbErrorMessage(error), error.code === "23505" ? dupe : undefined);
      if (!data?.length) return fail("Rehber başlığı bulunamadı.");
      refreshSite();
      return { ok: true, id: input.id, message: "Rehber içeriği kaydedildi." };
    }
    const { data, error } = await supabase.from("guide_articles").insert(row).select("id").single();
    if (error) return fail(dbErrorMessage(error), error.code === "23505" ? dupe : undefined);
    refreshSite();
    return { ok: true, id: data.id as string, message: "Rehber içeriği oluşturuldu." };
  });
}

export async function deleteGuide(id: string): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data, error } = await supabase.from("guide_articles").delete().eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Rehber başlığı silinemedi.");
    refreshSite();
    return { ok: true, message: "Rehber başlığı silindi." };
  });
}
