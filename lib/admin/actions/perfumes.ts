"use server";

import { mapPerfume, PERFUME_SELECT, type PerfumeRow } from "@/lib/db/mappers";
import type { Perfume } from "@/lib/types";
import { adminAction, dbErrorMessage, fail, refreshSite } from "../auth";
import type { ActionResult, PerfumeInput } from "../types";
import { RATING_KEYS } from "../types";
import { validatePerfume } from "../validate";
import { perfumeToInput } from "../convert";

const num = (s: string) => (s.trim() === "" ? "" : s.trim());

function toRpcPayload(i: PerfumeInput) {
  return {
    id: i.id ?? "",
    name: i.name.trim(), slug: i.slug.trim(), collection_id: i.collectionId,
    tagline: i.tagline.trim(), description: i.description.trim(), story: i.story.trim(),
    inspiration: i.inspiration.trim(), nose_note: i.noseNote.trim(),
    gender: i.gender, volume: i.volume.trim(), fragrance_family: i.family,
    has_pyramid: i.hasPyramid,
    notes: i.notes, accords: i.accords,
    ...Object.fromEntries(RATING_KEYS.map((k) => [k, num(i.ratings[k])])),
    extra_ratings: i.extraRatings.map((r) => ({ label: r.label.trim(), value: Number(r.value) })),
    season: i.seasons, occasion: i.occasion,
    main_image: i.mainImage, gallery_images: i.galleryImages.filter(Boolean),
    is_limited: i.isLimited, is_featured: i.isFeatured, status: i.status,
  };
}

export async function savePerfume(input: PerfumeInput): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const v = validatePerfume(input);
    if (Object.keys(v.errors).length) return fail("Formda düzeltilmesi gereken alanlar var.", v.errors);
    if (v.publishMissing.length) {
      return fail(`Yayınlamak için şu alanlar zorunlu: ${v.publishMissing.join(", ")}. Taslak olarak kaydedebilirsiniz.`);
    }
    const { data, error } = await supabase.rpc("admin_save_perfume", { p: toRpcPayload(input) });
    if (error) return fail(dbErrorMessage(error), error.code === "23505" ? { slug: "Bu adres başka bir parfümde kullanılıyor." } : undefined);
    refreshSite();
    return { ok: true, id: data as string, message: input.status === "published" ? "Parfüm yayında." : "Taslak kaydedildi." };
  });
}

export async function deletePerfume(id: string): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data, error } = await supabase.from("perfumes").delete().eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Parfüm silinemedi (bulunamadı ya da yetki yok).");
    refreshSite();
    return { ok: true, message: "Parfüm silindi." };
  });
}

async function loadAsInput(supabase: import("@supabase/supabase-js").SupabaseClient, id: string): Promise<{ input: PerfumeInput; p: Perfume } | string> {
  const { data, error } = await supabase.from("perfumes").select(PERFUME_SELECT).eq("id", id).maybeSingle();
  if (error) return dbErrorMessage(error);
  if (!data) return "Parfüm bulunamadı.";
  const row = data as unknown as PerfumeRow & { collection_id: string | null };
  const p = mapPerfume(row);
  return { p, input: perfumeToInput(p, row.collection_id ?? "") };
}

export async function setPerfumeStatus(id: string, status: "draft" | "published"): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    if (status === "published") {
      const loaded = await loadAsInput(supabase, id);
      if (typeof loaded === "string") return fail(loaded);
      const v = validatePerfume({ ...loaded.input, status });
      if (v.publishMissing.length) {
        return fail(`"${loaded.p.name}" yayınlanamadı. Eksik alanlar: ${v.publishMissing.join(", ")}. Düzenleme sayfasından tamamlayın.`);
      }
    }
    const { data, error } = await supabase.from("perfumes").update({ status }).eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Durum değiştirilemedi.");
    refreshSite();
    return { ok: true, message: status === "published" ? "Yayına alındı." : "Yayından kaldırıldı (taslak)." };
  });
}

export async function togglePerfumeFeatured(id: string, featured: boolean): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data, error } = await supabase.from("perfumes").update({ is_featured: featured }).eq("id", id).select("id");
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail("Güncellenemedi.");
    refreshSite();
    return { ok: true, message: featured ? "Öne çıkarıldı." : "Öne çıkarma kaldırıldı." };
  });
}

/** Aynı koleksiyondaki parfümler arasında sıra değiştirir. */
export async function movePerfume(id: string, dir: "up" | "down"): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data: me, error: e1 } = await supabase.from("perfumes").select("id, collection_id").eq("id", id).maybeSingle();
    if (e1) return fail(dbErrorMessage(e1));
    if (!me) return fail("Parfüm bulunamadı.");
    let q = supabase.from("perfumes").select("id").order("sort_order").order("created_at");
    q = me.collection_id ? q.eq("collection_id", me.collection_id) : q.is("collection_id", null);
    const { data: list, error: e2 } = await q;
    if (e2) return fail(dbErrorMessage(e2));
    const ids = (list ?? []).map((r) => r.id as string);
    const idx = ids.indexOf(id), to = dir === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || to < 0 || to >= ids.length) return { ok: true };
    [ids[idx], ids[to]] = [ids[to], ids[idx]];
    for (const [n, pid] of ids.entries()) {
      const { error } = await supabase.from("perfumes").update({ sort_order: (n + 1) * 10 }).eq("id", pid);
      if (error) return fail(dbErrorMessage(error));
    }
    refreshSite();
    return { ok: true };
  });
}

export async function assignPerfumeToCollection(perfumeId: string, collectionId: string | null): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const { data, error } = await supabase.from("perfumes").update({ collection_id: collectionId }).eq("id", perfumeId).select("id");
    if (error) {
      if (error.code === "23514") return fail("Yayındaki bir parfüm koleksiyonsuz bırakılamaz. Önce başka bir koleksiyona taşıyın ya da taslağa alın.");
      return fail(dbErrorMessage(error));
    }
    if (!data?.length) return fail("Parfüm güncellenemedi.");
    refreshSite();
    return { ok: true, message: collectionId ? "Koleksiyona eklendi." : "Koleksiyondan çıkarıldı." };
  });
}
