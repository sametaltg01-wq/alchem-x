"use client";

import { useState } from "react";
import { saveCollection } from "@/lib/admin/actions/collections";
import type { CollectionInput } from "@/lib/admin/types";
import { slugify } from "@/lib/slug";
import { Field } from "../ui";
import { ImageField } from "../ImageField";
import { useSaver } from "./useSaver";

export function CollectionForm({ initial }: { initial: CollectionInput }) {
  const [s, setS] = useState(initial);
  const [touched, setTouched] = useState(!!initial.id);
  const { pending, error, fe, okMsg, run } = useSaver(initial.id ? null : "/admin/koleksiyonlar");
  const set = <K extends keyof CollectionInput>(k: K, v: CollectionInput[K]) => setS((p) => ({ ...p, [k]: v }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveCollection(s)); }} className="a-card grid max-w-2xl gap-5">
      {error && <p role="alert" className="border border-[#9b2c2c] px-4 py-3 text-[0.9rem] text-[#9b2c2c]">{error}</p>}
      {okMsg && <p role="status" className="border border-gold px-4 py-3 text-[0.9rem]">{okMsg}</p>}
      <Field label="Koleksiyon adı" htmlFor="c-name" required error={fe.name}>
        <input id="c-name" className="a-input" value={s.name} onChange={(e) => { set("name", e.target.value); if (!touched) set("slug", slugify(e.target.value)); }} />
      </Field>
      <Field label="Adres (slug)" htmlFor="c-slug" required error={fe.slug} hint="Sitedeki adres: /koleksiyonlar/adres">
        <input id="c-slug" className="a-input" value={s.slug} onChange={(e) => { setTouched(true); set("slug", e.target.value); }} />
      </Field>
      <Field label="Açıklama" htmlFor="c-desc">
        <textarea id="c-desc" rows={4} className="a-input" value={s.description} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <ImageField label="Kapak fotoğrafı" value={s.coverImage} onChange={(u) => set("coverImage", u)} hint="Ana sayfadaki koleksiyon bandı için kapağı olan ilk koleksiyon kullanılır." />
      <div><button className="a-btn a-btn-gold" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</button></div>
    </form>
  );
}
