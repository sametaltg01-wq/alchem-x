"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Tarayıcı istemcisi: yalnızca anon anahtar + kullanıcının oturumu. Medya yüklemesi RLS ile korunur. */
export function createBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase ortam değişkenleri tanımlı değil.");
  return createBrowserClient(url, key);
}
