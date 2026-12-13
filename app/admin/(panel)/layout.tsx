import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { AnalyticsOptOut } from "@/components/admin/AnalyticsOptOut";
import { requireAdmin } from "@/lib/admin/auth";
import { logout } from "@/lib/admin/actions/session";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = { title: { default: "Yönetim", template: "%s | ALCHEMIX Yönetim" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!getSupabaseEnv()) {
    return (
      <main className="mx-auto max-w-xl px-6 py-32">
        <h1 className="display text-5xl">Supabase bağlı değil</h1>
        <p className="mt-5 font-light text-ink/80">Yönetim paneli için .env.local dosyasında NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY tanımlanmalı. README&apos;deki kurulum adımlarına bakın.</p>
      </main>
    );
  }
  const { user } = await requireAdmin();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <AnalyticsOptOut />
      <aside className="bg-ink px-3 py-4 text-ivory md:sticky md:top-0 md:flex md:h-screen md:flex-col md:py-8">
        <Link href="/admin" className="block px-3 pb-4 font-serif text-xl font-medium tracking-wordmark md:pb-8">ALCHEMIX</Link>
        <AdminNav />
        <div className="mt-4 border-t border-white/10 px-3 pt-4 md:mt-auto">
          <Link href="/" target="_blank" className="block pb-3 text-[0.85rem] font-light text-ivory/70 hover:text-gold">Siteyi görüntüle</Link>
          <p className="truncate pb-3 text-[0.78rem] font-light text-stone" title={user.email ?? ""}>{user.email}</p>
          <form action={logout}><button className="text-[0.85rem] font-light text-ivory/80 underline-offset-4 hover:text-gold hover:underline">Çıkış yap</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
