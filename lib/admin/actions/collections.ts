"use server";

import { adminAction, dbErrorMessage, fail, refreshSite } from "../auth";
import type { ActionResult, CollectionInput } from "../types";
import { validateCollection } from "../validate";

export async function saveCollection(input: CollectionInput): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const v = validateCollection(input);
    if (Object.keys(v.errors).length) return fail("Formda düzeltilmesi gereken alanlar var.", v.errors);
    const row = {
      name: input.name.trim(), slug: input.slug.trim(),
      description: input.description.trim(), cover_image: input.coverImage.trim() || null,
    };
    if (input.id) {
      const { data, error } = await supabase.from("collections").update(row).eq("id", input.id).select("id");
      if (error) return fail(dbErrorMessage(error), error.code === "23505" ? { slug: "Bu adres başka bir koleksiyonda kullanılıyor." } : undefined);
      if (!data?.length) return fail("Koleksiyon bulunamadı.");
      refreshSite();
      return { ok: true, id: input.id, message: "Koleksiyon kaydedildi." };
    }
    const { data: last } = await supabase.from("collections").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const sort_order = ((last?.[0]?.sort_order as number | undefined) ?? 0) + 1;
    const { data, error } = await supabase.from("collections").insert({ ...row, sort_order }).select("id").single();
    if (error) return fail(dbErrorMessage(error), error.code === "23505" ? { slug: "Bu adres başka bir koleksiyonda kullanılıyor." } : undefined);
    refreshSite();
    return { ok: true, id: data.id as string, message: "Koleksiyon oluşturuldu." };
  });
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { count } = await supabase.from("perfumes").select("id", { count: "exact", head: true }).eq("collection_id", id);
    if (count && count > 0) {
      return fail(`Bu koleksiyonda ${count} parfüm var. Silmeden önce parfümleri başka bir koleksiyona taşıyın.`);
    }
    const { data, error } = await supabase.from("collections").delete().eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Koleksiyon silinemedi.");
    refreshSite();
    return { ok: true, message: "Koleksiyon silindi." };
  });
}

export async function moveCollection(id: string, dir: "up" | "down"): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data: list, error } = await supabase.from("collections").select("id").order("sort_order").order("created_at");
    if (error) return fail(dbErrorMessage(error));
    const ids = (list ?? []).map((r) => r.id as string);
    const idx = ids.indexOf(id), to = dir === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || to < 0 || to >= ids.length) return { ok: true };
    [ids[idx], ids[to]] = [ids[to], ids[idx]];
    for (const [n, cid] of ids.entries()) {
      const { error: e } = await supabase.from("collections").update({ sort_order: (n + 1) * 10 }).eq("id", cid);
      if (e) return fail(dbErrorMessage(e));
    }
    refreshSite();
    return { ok: true };
  });
}
