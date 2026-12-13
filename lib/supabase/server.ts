import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

/** Oturum çerezleriyle çalışan sunucu istemcisi (yönetim paneli). Kullanıcının kendi yetkisiyle sorgular; RLS geçerlidir. */
export function createServerSupabase() {
  const env = getSupabaseEnv();
  if (!env) throw new Error("Supabase ortam değişkenleri tanımlı değil.");
  const store = cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* Server Component içinde çerez yazılamaz; middleware oturumu yeniler. */
        }
      },
    },
  });
}
