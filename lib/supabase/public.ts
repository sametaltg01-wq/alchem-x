import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Çerezsiz, yalnızca anon anahtarla çalışan okuma istemcisi (herkese açık sayfalar).
 * RLS yalnızca yayınlanmış içeriği döndürür. Yanıtlar 60 sn önbelleğe alınır ve
 * "content" etiketiyle yönetim panelinden anında geçersiz kılınabilir (Aşama 7).
 */
export function createPublicClient(): SupabaseClient {
  const env = getSupabaseEnv();
  if (!env) throw new Error("Supabase ortam değişkenleri tanımlı değil.");
  return createClient(env.url, env.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, next: { revalidate: 60, tags: ["content"] } } as RequestInit),
    },
  });
}
