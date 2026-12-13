import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminContext } from "@/lib/admin/auth";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Yönetici girişi", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: { hata?: string } }) {
  const connected = !!getSupabaseEnv();
  if (connected) {
    const ctx = await getAdminContext();
    if (ctx?.isAdmin) redirect("/admin");
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-5 text-ivory">
      <div className="w-full max-w-sm">
        <p className="font-serif text-2xl font-medium tracking-wordmark">ALCHEMIX</p>
        <div className="mt-4 h-px w-full bg-gold/60" />
        <h1 className="display mt-8 text-5xl">Yönetici girişi</h1>
        {!connected ? (
          <p role="alert" className="mt-8 border border-gold px-4 py-3 text-[0.9rem] font-light">Supabase bağlantısı tanımlı değil. README&apos;deki kurulum adımlarını tamamlayın.</p>
        ) : (
          <>
            {searchParams.hata === "yetkisiz" && (
              <p role="alert" className="mt-8 border border-gold px-4 py-3 text-[0.9rem] font-light">Bu hesap yönetici yetkisine sahip değil.</p>
            )}
            <LoginForm />
          </>
        )}
      </div>
    </main>
  );
}
