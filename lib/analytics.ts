"use client";

export type EventType = "page_view" | "perfume_view" | "collection_view" | "favorite_add" | "compare_add" | "article_view";

const OPT_OUT_KEY = "alchemix:ignore-analytics";
const SESSION_KEY = "alchemix:sid";

/** Yöneticinin kendi gezintisi sayılmasın diye panel bu işareti koyar. */
export function setAnalyticsOptOut() {
  try { localStorage.setItem(OPT_OUT_KEY, "1"); } catch { /* yoksay */ }
}

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      const bytes = crypto.getRandomValues(new Uint8Array(12));
      id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

/** Bot, otomasyon, "Do Not Track" ve yönetici gezintisi sayılmaz. Sonuç sunucuda da yeniden süzülür. */
function shouldSkip(): boolean {
  if (typeof navigator === "undefined") return true;
  const ua = navigator.userAgent || "";
  if (navigator.webdriver) return true;
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget/i.test(ua)) return true;
  if (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return true;
  try { if (localStorage.getItem(OPT_OUT_KEY)) return true; } catch { /* yoksay */ }
  return false;
}

export function track(type: EventType, opts: { path?: string; slug?: string } = {}) {
  if (shouldSkip()) return;
  const sid = sessionId();
  if (!sid) return;
  const body = JSON.stringify({ type, path: opts.path ?? null, slug: opts.slug ?? null, sid });
  try {
    fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch { /* istatistik hatası siteyi etkilemez */ }
}
