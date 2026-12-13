"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Sayfa değişimlerinde sayfa ve içerik görüntülemelerini bildirir. Çerez ve kişisel veri yok. */
export function Tracker() {
  const path = usePathname();
  useEffect(() => {
    if (!path) return;
    track("page_view", { path });
    const m = path.match(/^\/(parfumler|koleksiyonlar|journal)\/([a-z0-9-]+)$/);
    if (!m || m[2] === "kategori") return;
    const type = m[1] === "parfumler" ? "perfume_view" : m[1] === "koleksiyonlar" ? "collection_view" : "article_view";
    track(type, { path, slug: m[2] });
  }, [path]);
  return null;
}
