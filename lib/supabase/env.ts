export function getSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return url && anonKey ? { url, anonKey } : null;
}

export type DataSource = "supabase" | "seed";

/**
 * Veri kaynağı kuralı (eksik bağlantı başarılıymış gibi gösterilmez):
 * - Supabase değişkenleri varsa → Supabase.
 * - Yoksa geliştirme modunda örnek veri + görünür uyarı bandı.
 * - Yoksa üretimde → hata (yalnızca ALCHEMIX_ALLOW_SEED=true ile bilerek aşılır).
 */
export function resolveDataSource(): DataSource {
  if (getSupabaseEnv()) return "supabase";
  if (process.env.NODE_ENV !== "production" || process.env.ALCHEMIX_ALLOW_SEED === "true") return "seed";
  throw new Error(
    "Supabase bağlantı bilgileri eksik: NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY tanımlanmalı (bkz. .env.example)."
  );
}
