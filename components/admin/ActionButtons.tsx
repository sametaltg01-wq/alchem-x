"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/admin/types";
import { ConfirmDialog } from "./ConfirmDialog";

export interface ActionItem {
  label: string;
  run: () => Promise<ActionResult>;
  tone?: "danger" | "gold";
  confirm?: { title: string; text: string; confirmLabel?: string };
  /** Başarıdan sonra gidilecek adres (ör. silince listeye dön). Yoksa sayfa yenilenir. */
  redirectTo?: string;
}

export function ActionButtons({ items }: { items: ActionItem[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [asking, setAsking] = useState<ActionItem | null>(null);

  const exec = (item: ActionItem) =>
    start(async () => {
      setMsg(null);
      let res: ActionResult;
      try {
        res = await item.run();
      } catch {
        res = { ok: false, error: "İşlem sırasında bir hata oluştu. Lütfen tekrar deneyin." };
      }
      setAsking(null);
      if (res.ok) {
        if (item.redirectTo) router.push(`${item.redirectTo}${item.redirectTo.includes("?") ? "&" : "?"}ok=${encodeURIComponent(res.message ?? "Tamamlandı.")}`);
        else { setMsg(res.message ? { ok: true, text: res.message } : null); router.refresh(); }
      } else setMsg({ ok: false, text: res.error });
    });

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <button
            key={it.label} type="button" disabled={pending}
            className={`a-btn a-btn-sm ${it.tone === "danger" ? "a-btn-danger" : it.tone === "gold" ? "a-btn-gold" : "a-btn-ghost"}`}
            onClick={() => (it.confirm ? setAsking(it) : exec(it))}
          >
            {it.label}
          </button>
        ))}
      </div>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`mt-2 max-w-md text-[0.8rem] ${msg.ok ? "text-stone" : "text-[#9b2c2c]"}`}>{msg.text}</p>
      )}
      <ConfirmDialog
        open={!!asking} busy={pending}
        title={asking?.confirm?.title ?? ""} text={asking?.confirm?.text ?? ""}
        confirmLabel={asking?.confirm?.confirmLabel}
        onCancel={() => setAsking(null)} onConfirm={() => asking && exec(asking)}
      />
    </div>
  );
}
