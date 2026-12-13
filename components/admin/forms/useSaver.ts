"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/admin/types";

/** Formlar için ortak kaydetme akışı: bekleme, hata, alan hataları, başarıda yönlendirme. */
export function useSaver(redirectTo: string | null) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [fe, setFe] = useState<Record<string, string>>({});
  const [okMsg, setOkMsg] = useState("");

  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      setError(""); setFe({}); setOkMsg("");
      let res: ActionResult;
      try { res = await fn(); }
      catch { setError("Kaydedilemedi: sunucuya ulaşılamadı. Lütfen tekrar deneyin."); return; }
      if (res.ok) {
        if (redirectTo) router.push(`${redirectTo}?ok=${encodeURIComponent(res.message ?? "Kaydedildi.")}`);
        else { setOkMsg(res.message ?? "Kaydedildi."); router.refresh(); }
      } else { setError(res.error); setFe(res.fieldErrors ?? {}); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
  return { pending, error, fe, okMsg, run };
}
