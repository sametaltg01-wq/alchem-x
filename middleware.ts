import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** /admin altını korur: oturumsuz ziyaretçi giriş sayfasına yönlendirilir; arama motorlarından gizlenir. */
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (!url || !key) return res; // Panel sayfaları kendi "bağlantı yok" ekranını gösterir.

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const isLogin = req.nextUrl.pathname === "/admin/giris";
  if (!user && !isLogin) {
    const redirect = NextResponse.redirect(new URL("/admin/giris", req.url));
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirect;
  }
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
