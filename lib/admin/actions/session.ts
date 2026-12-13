"use server";

import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabase } from "@/lib/supabase/server";

export interface LoginState { error?: string }

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!getSupabaseEnv()) return { error: "Supabase bağlantısı tanımlı değil." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "E-posta ve şifre gerekli." };

  const supabase = createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "E-posta veya şifre hatalı." };

  const { data: profile } = await supabase.from("admin_profiles").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return { error: "Bu hesap yönetici yetkisine sahip değil." };
  }
  redirect("/admin");
}

export async function logout() {
  if (getSupabaseEnv()) await createServerSupabase().auth.signOut();
  redirect("/admin/giris");
}
