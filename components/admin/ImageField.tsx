"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { MEDIA_BUCKET, uploadImage } from "@/lib/admin/image";

interface MediaItem { name: string; url: string }

function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const sb = createBrowserSupabase();
      const { data, error: e } = await sb.storage.from(MEDIA_BUCKET).list("", { limit: 300, sortBy: { column: "created_at", order: "desc" } });
      if (e) throw e;
      setItems((data ?? []).filter((f) => f.name && !f.name.startsWith(".")).map((f) => ({
        name: f.name, url: sb.storage.from(MEDIA_BUCKET).getPublicUrl(f.name).data.publicUrl,
      })));
    } catch (e) {
      setError(`Medya listesi alınamadı: ${e instanceof Error ? e.message : "bilinmeyen hata"}`);
      setItems([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setError("");
    const sb = createBrowserSupabase();
    const errs: string[] = [];
    let last = "";
    for (const f of Array.from(files)) {
      const r = await uploadImage(sb, f);
      if ("error" in r) errs.push(r.error); else last = r.url;
    }
    setBusy(false);
    if (errs.length) setError(errs.join(" "));
    await load();
    if (last && !errs.length) onPick(last);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Görsel seç" className="flex max-h-[90vh] w-full max-w-4xl flex-col border border-ink/20 bg-ivory" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink/15 px-5 py-4">
          <h2 className="display text-3xl">Görsel seç</h2>
          <button type="button" aria-label="Kapat" onClick={onClose}><X size={22} strokeWidth={1.25} /></button>
        </div>
        <div className="border-b border-ink/15 px-5 py-4">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          <button type="button" className="a-btn a-btn-gold a-btn-sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? "Yükleniyor…" : "Yeni görsel yükle"}
          </button>
          <span className="ml-3 text-[0.8rem] font-light text-stone">JPG, PNG veya WebP. Otomatik optimize edilir.</span>
          {error && <p role="alert" className="a-error">{error}</p>}
        </div>
        <div className="overflow-y-auto p-5">
          {items === null ? <p className="font-light text-stone">Yükleniyor…</p> : items.length === 0 ? (
            <p className="font-light text-stone">Medya kütüphanesi boş. Yukarıdan görsel yükleyin.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((m) => (
                <li key={m.name}>
                  <button type="button" onClick={() => onPick(m.url)} className="group block w-full border border-ink/15 hover:border-gold" title={m.name}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.name} loading="lazy" className="aspect-square w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function ImageField({
  label, value, onChange, error, hint,
}: { label: string; value: string; onChange: (url: string) => void; error?: string; hint?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <span className="a-label">{label}</span>
      <div className="flex items-start gap-4">
        <div className="flex h-28 w-24 shrink-0 items-center justify-center border border-dashed border-ink/25 bg-white/50 text-[0.75rem] text-stone">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : "Görsel yok"}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => setOpen(true)}>{value ? "Değiştir" : "Görsel seç"}</button>
          {value && <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => onChange("")}>Kaldır</button>}
        </div>
      </div>
      {hint && !error && <p className="a-hint">{hint}</p>}
      {error && <p role="alert" className="a-error">{error}</p>}
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(u) => { onChange(u); setOpen(false); }} />}
    </div>
  );
}
