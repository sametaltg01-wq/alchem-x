"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { MEDIA_BUCKET, uploadImage } from "@/lib/admin/image";
import { ConfirmDialog } from "./ConfirmDialog";

interface Item { name: string; url: string; size: number | null; created: string | null }

export function MediaLibrary({ usedText }: { usedText: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState<Item | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const sb = createBrowserSupabase();
      const { data, error: e } = await sb.storage.from(MEDIA_BUCKET).list("", { limit: 500, sortBy: { column: "created_at", order: "desc" } });
      if (e) throw e;
      setItems((data ?? []).filter((f) => f.name && !f.name.startsWith(".")).map((f) => ({
        name: f.name, url: sb.storage.from(MEDIA_BUCKET).getPublicUrl(f.name).data.publicUrl,
        size: (f.metadata as { size?: number } | null)?.size ?? null, created: f.created_at ?? null,
      })));
    } catch (e) {
      setError(`Medya listesi alınamadı: ${e instanceof Error ? e.message : "bilinmeyen hata"}`);
      setItems([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setError(""); setNote("");
    const sb = createBrowserSupabase();
    const errs: string[] = []; let ok = 0;
    for (const f of Array.from(files)) { const r = await uploadImage(sb, f); if ("error" in r) errs.push(r.error); else ok++; }
    setBusy(false);
    if (errs.length) setError(errs.join(" "));
    if (ok) setNote(`${ok} görsel yüklendi.`);
    await load();
  };

  const remove = async () => {
    if (!del) return;
    setBusy(true); setError("");
    const { error: e } = await createBrowserSupabase().storage.from(MEDIA_BUCKET).remove([del.name]);
    setBusy(false);
    if (e) { setError(`Silinemedi: ${e.message}`); setDel(null); return; }
    setNote("Görsel silindi."); setDel(null); await load();
  };

  const copy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); setNote("Adres kopyalandı."); } catch { setError("Adres kopyalanamadı."); }
  };

  const inUse = (n: string) => usedText.includes(n);
  const kb = (n: number | null) => (n == null ? "" : n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

  return (
    <div>
      <div className="a-card mb-8">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        <button type="button" className="a-btn a-btn-gold" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? "İşleniyor…" : "Görsel yükle"}</button>
        <p className="a-hint">JPG, JPEG, PNG ve WebP kabul edilir. Görseller en fazla 2400 piksele küçültülüp WebP&apos;ye çevrilir; sonuç 5 MB&apos;ı geçemez.</p>
        {error && <p role="alert" className="a-error">{error}</p>}
        {note && <p role="status" className="mt-2 text-[0.85rem]">{note}</p>}
      </div>

      {items === null ? <p className="font-light text-stone">Yükleniyor…</p> : items.length === 0 ? (
        <p className="border border-dashed border-ink/25 px-6 py-12 text-center font-light text-stone">Medya kütüphanesi boş.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
          {items.map((m) => (
            <li key={m.name} className="a-card !p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.name} loading="lazy" className="aspect-square w-full object-cover" />
              <p className="mt-2 truncate text-[0.78rem] font-light" title={m.name}>{m.name}</p>
              <p className="flex items-center gap-2 text-[0.75rem] text-stone">{kb(m.size)} {inUse(m.name) && <span className="a-badge border-gold text-ink">Kullanımda</span>}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => copy(m.url)}>Adresi kopyala</button>
                <button type="button" className="a-btn a-btn-danger a-btn-sm" onClick={() => setDel(m)}>Sil</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={!!del} busy={busy} title="Görsel silinsin mi?"
        text={del && inUse(del.name) ? "Bu görsel sitede kullanılıyor. Silerseniz ilgili sayfalarda görsel kırık görünür. Önce içerikten kaldırmanız önerilir." : "Görsel kalıcı olarak silinecek."}
        onCancel={() => setDel(null)} onConfirm={remove}
      />
    </div>
  );
}
