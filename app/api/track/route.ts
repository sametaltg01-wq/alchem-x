import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const runtime = "nodejs";

const TYPES = new Set(["page_view", "perfume_view", "collection_view", "favorite_add", "compare_add", "article_view"]);
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python-requests|httpclient|facebookexternalhit|embedly/i;

const done = () => new NextResponse(null, { status: 204 });

/**
 * Olay alma ucu. Bot, Do Not Track, yabancı kaynak ve geçersiz gövde sessizce atlanır (204).
 * IP ve kullanıcı ajanı SAKLANMAZ; yalnızca süzme için okunur.
 */
export async function POST(req: NextRequest) {
  const env = getSupabaseEnv();
  if (!env) return done();

  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return done();
  if (req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") return done();

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) return done();
    } catch { return done(); }
  }
  if (Number(req.headers.get("content-length") ?? 0) > 2048) return done();

  let b: { type?: unknown; path?: unknown; slug?: unknown; sid?: unknown };
  try { b = await req.json(); } catch { return done(); }
  if (typeof b.type !== "string" || !TYPES.has(b.type)) return done();
  const str = (v: unknown, max: number) => (typeof v === "string" && v.length <= max ? v : "");

  const supabase = createClient(env.url, env.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await supabase.rpc("track_event", {
    p_type: b.type, p_path: str(b.path, 160), p_slug: str(b.slug, 120), p_session: str(b.sid, 64),
  });
  if (error) console.error("track_event hatası:", error.message);
  return done();
}
