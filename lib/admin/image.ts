"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

export const MEDIA_BUCKET = "media";
export const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_INPUT = 20 * 1024 * 1024;
const MAX_OUTPUT = 5 * 1024 * 1024;
const MAX_SIDE = 2400;
const MIN_SIDE = 300;

/** Biçimi ve boyutu denetler, uzun kenarı 2400 px'e indirip WebP'ye çevirir (tarayıcıda). */
export async function prepareImage(file: File): Promise<{ blob: Blob; width: number; height: number } | { error: string }> {
  if (!ACCEPTED.includes(file.type)) return { error: `${file.name}: yalnızca JPG, JPEG, PNG ve WebP yüklenebilir.` };
  if (file.size > MAX_INPUT) return { error: `${file.name}: dosya 20 MB'tan büyük.` };
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    return { error: `${file.name}: görsel okunamadı (bozuk dosya olabilir).` };
  }
  if (Math.min(bmp.width, bmp.height) < MIN_SIDE) {
    return { error: `${file.name}: görsel çok küçük (en az ${MIN_SIDE} piksel olmalı).` };
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { error: "Tarayıcı görsel işlemeyi desteklemiyor." };
  ctx.drawImage(bmp, 0, 0, w, h);
  for (const q of [0.86, 0.75, 0.6]) {
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", q));
    if (blob && blob.size <= MAX_OUTPUT) return { blob, width: w, height: h };
  }
  return { error: `${file.name}: görsel optimize edildikten sonra bile 5 MB'tan büyük.` };
}

export async function uploadImage(supabase: SupabaseClient, file: File): Promise<{ url: string; name: string } | { error: string }> {
  const prepared = await prepareImage(file);
  if ("error" in prepared) return prepared;
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "gorsel";
  const name = `${Date.now()}-${base}.webp`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(name, prepared.blob, { contentType: "image/webp", upsert: false });
  if (error) return { error: `${file.name}: yüklenemedi (${error.message}).` };
  return { url: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(name).data.publicUrl, name };
}
