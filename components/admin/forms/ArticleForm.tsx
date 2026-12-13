"use client";

import { useEffect, useState } from "react";
import { saveArticle } from "@/lib/admin/actions/articles";
import type { ArticleInput } from "@/lib/admin/types";
import { slugify } from "@/lib/slug";
import { Field } from "../ui";
import { ImageField } from "../ImageField";
import { useSaver } from "./useSaver";

export function ArticleForm({ initial, categories }: { initial: ArticleInput; categories: { id: string; name: string }[] }) {
  const [s, setS] = useState(initial);
  const [touched, setTouched] = useState(!!initial.id);
  const { pending, error, fe, run } = useSaver("/admin/yazilar");
  // Tarih sunucudan ISO gelir; tarayıcının saat dilimine göre yerel saate çevrilir.
  useEffect(() => {
    setS((p) => (/[zZ]|[+-]\d\d:?\d\d$/.test(p.publishedAt) ? { ...p, publishedAt: toLocalInput(new Date(p.publishedAt)) } : p));
  }, []);
  const set = <K extends keyof ArticleInput>(k: K, v: ArticleInput[K]) => setS((p) => ({ ...p, [k]: v }));

  const submit = (status: "draft" | "published") => {
    const local = status === "published" && !s.publishedAt ? toLocalInput(new Date()) : s.publishedAt;
    const d = local ? new Date(local) : null;
    const publishedAt = d && !Number.isNaN(d.getTime()) ? d.toISOString() : "";
    run(() => saveArticle({ ...s, status, publishedAt }));
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(s.status); }} className="grid max-w-4xl gap-6">
      {error && <p role="alert" className="border border-[#9b2c2c] px-4 py-3 text-[0.9rem] text-[#9b2c2c]">{error}</p>}
      <div className="a-card grid gap-5">
        <Field label="Başlık" htmlFor="a-title" required error={fe.title}>
          <input id="a-title" className="a-input" value={s.title} onChange={(e) => { set("title", e.target.value); if (!touched) set("slug", slugify(e.target.value)); }} />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Adres (slug)" htmlFor="a-slug" required error={fe.slug} hint="Sitedeki adres: /journal/adres">
            <input id="a-slug" className="a-input" value={s.slug} onChange={(e) => { setTouched(true); set("slug", e.target.value); }} />
          </Field>
          <Field label="Kategori" htmlFor="a-cat">
            <select id="a-cat" className="a-input" value={s.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              <option value="">Seçilmedi</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Yayın tarihi" htmlFor="a-date" hint="Gelecek bir tarih verirseniz yazı o tarihe kadar sitede görünmez.">
            <input id="a-date" type="datetime-local" className="a-input" value={s.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
          </Field>
        </div>
        <ImageField label="Kapak fotoğrafı" value={s.coverImage} onChange={(u) => set("coverImage", u)} />
        <Field label="Özet" htmlFor="a-sum">
          <textarea id="a-sum" rows={3} className="a-input" value={s.summary} onChange={(e) => set("summary", e.target.value)} />
        </Field>
        <Field label="İçerik" htmlFor="a-content" hint="Paragrafları boş satırla ayırın. Alt başlık için satırı “## ” ile başlatın.">
          <textarea id="a-content" rows={16} className="a-input font-serif text-[1.05rem]" value={s.content} onChange={(e) => set("content", e.target.value)} />
        </Field>
      </div>
      <div className="a-card grid gap-5">
        <h2 className="display text-2xl">SEO</h2>
        <Field label="SEO başlığı" htmlFor="a-seot" error={fe.seoTitle} hint={`${s.seoTitle.length}/70. Boşsa yazı başlığı kullanılır.`}>
          <input id="a-seot" className="a-input" value={s.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
        </Field>
        <Field label="SEO açıklaması" htmlFor="a-seod" error={fe.seoDescription} hint={`${s.seoDescription.length}/170. Boşsa özet kullanılır.`}>
          <textarea id="a-seod" rows={2} className="a-input" value={s.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
        </Field>
      </div>
      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-ink/15 bg-ivory/95 py-4 backdrop-blur">
        <button type="button" className="a-btn a-btn-ghost" disabled={pending} onClick={() => submit("draft")}>
          {pending ? "Kaydediliyor…" : "Taslak olarak kaydet"}
        </button>
        <button type="button" className="a-btn a-btn-gold" disabled={pending} onClick={() => submit("published")}>
          {pending ? "Kaydediliyor…" : initial.status === "published" ? "Kaydet (yayında)" : "Yayınla"}
        </button>
        <span className="text-[0.8rem] font-light text-stone">Yayınlamak için kategori, özet, içerik, kapak ve tarih gerekir.</span>
      </div>
    </form>
  );
}

export function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
