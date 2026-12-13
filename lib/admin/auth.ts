import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { ActionResult } from "./types";

export interface AdminContext { supabase: SupabaseClient; user: User }

/** Oturumu ve admin_profiles kaydını doğrular. Giriş yoksa null, yönetici değilse isAdmin=false. */
export async function getAdminContext(): Promise<(AdminContext & { isAdmin: boolean }) | null> {
  if (!getSupabaseEnv()) return null;
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  return { supabase, user, isAdmin: !!data };
}

/** Sayfalar için: yetkisizse yönlendirir. */
export async function requireAdmin(): Promise<AdminContext> {
  const ctx = await getAdminContext();
  if (!ctx) redirect("/admin/giris");
  if (!ctx.isAdmin) redirect("/admin/giris?hata=yetkisiz");
  return ctx;
}

type DbError = { code?: string; message?: string; details?: string } | null | undefined;

export function dbErrorMessage(e: DbError): string {
  switch (e?.code) {
    case "23505": return "Bu adres (slug) ya da ad başka bir kayıtta zaten kullanılıyor.";
    case "23514": return "Kayıt kuralları karşılanmadı: yayınlamak için zorunlu alanlar eksik ya da bir değer geçersiz.";
    case "23503": return "Bu kayıt başka kayıtlarla ilişkili olduğu için işlem yapılamadı.";
    case "42501": return "Bu işlem için yetkiniz yok. Lütfen yeniden giriş yapın.";
    case "P0002": return "Kayıt bulunamadı (başka biri silmiş olabilir).";
    default: return e?.message ? `Veritabanı hatası: ${e.message}` : "Beklenmeyen bir hata oluştu.";
  }
}

/** Server action sarmalayıcı: yetki + hata yakalama. Hata asla başarı gibi dönmez. */
export async function adminAction(fn: (ctx: AdminContext) => Promise<ActionResult>): Promise<ActionResult> {
  try {
    const ctx = await getAdminContext();
    if (!ctx || !ctx.isAdmin) return { ok: false, error: "Oturumunuzun süresi dolmuş ya da yetkiniz yok. Lütfen yeniden giriş yapın." };
    return await fn(ctx);
  } catch (e) {
    if (e instanceof Error && e.message.includes("NEXT_REDIRECT")) throw e;
    return { ok: false, error: e instanceof Error ? e.message : "Beklenmeyen bir hata oluştu." };
  }
}

export function refreshSite() {
  revalidateTag("content");
  revalidatePath("/", "layout");
}

export const fail = (error: string, fieldErrors?: Record<string, string>): ActionResult => ({ ok: false, error, fieldErrors });
