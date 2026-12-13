"use client";

import { useState } from "react";
import { saveGuide } from "@/lib/admin/actions/guide";
import type { GuideInput } from "@/lib/admin/types";
import { slugify } from "@/lib/slug";
import { Field } from "../ui";
import { ImageField } from "../ImageField";
import { useSaver } from "./useSaver";

export function GuideForm({ initial }: { initial: GuideInput }) {
  const [s, setS] = useState(initial);
  const [touched, setTouched] = useState(!!initial.id);
  const { pending, error, fe, run } = useSaver("/admin/rehber");
  const set = <K extends keyof GuideInput>(k: K, v: GuideInput[K]) => setS((p) => ({ ...p, [k]: v }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveGuide(s)); }} className="a-card grid max-w-3xl gap-5">
      {error && <p role="alert" className="border border-[#9b2c2c] px-4 py-3 text-[0.9rem] text-[#9b2c2c]">{error}</p>}
      <Field label="Başlık" htmlFor="g-title" required error={fe.title}>
        <input id="g-title" className="a-input" value={s.title} onChange={(e) => { set("title", e.target.value); if (!touched) set("slug", slugify(e.target.value)); }} />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Adres (slug)" htmlFor="g-slug" required error={fe.slug} hint="Sitedeki adres: /koku-rehberi/adres">
          <input id="g-slug" className="a-input" value={s.slug} onChange={(e) => { setTouched(true); set("slug", e.target.value); }} />
        </Field>
        <Field label="Sıra" htmlFor="g-sort" error={fe.sortOrder} hint="Küçük sayı önce görünür.">
          <input id="g-sort" inputMode="numeric" className="a-input" value={s.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
        </Field>
      </div>
      <Field label="Özet" htmlFor="g-sum"><textarea id="g-sum" rows={2} className="a-input" value={s.summary} onChange={(e) => set("summary", e.target.value)} /></Field>
      <ImageField label="Görsel" value={s.image} onChange={(u) => set("image", u)} />
      <Field label="İçerik" htmlFor="g-body" hint="Alt başlık için satırı “## ” ile başlatın; paragrafları boş satırla ayırın.">
        <textarea id="g-body" rows={16} className="a-input font-serif text-[1.05rem]" value={s.body} onChange={(e) => set("body", e.target.value)} />
      </Field>
      <Field label="Durum" htmlFor="g-status">
        <select id="g-status" className="a-input" value={s.status} onChange={(e) => set("status", e.target.value as GuideInput["status"])}>
          <option value="draft">Taslak</option><option value="published">Yayında</option>
        </select>
      </Field>
      <div><button className="a-btn a-btn-gold" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</button></div>
    </form>
  );
}
