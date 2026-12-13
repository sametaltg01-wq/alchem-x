"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { savePerfume } from "@/lib/admin/actions/perfumes";
import { RATING_KEYS, ratingLabels, type PerfumeInput } from "@/lib/admin/types";
import { familyOptions, genderOptions, seasonOptions } from "@/lib/filters";
import { slugify } from "@/lib/slug";
import { Field } from "../ui";
import { ImageField } from "../ImageField";
import { TagInput } from "../TagInput";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="a-card">
      <legend className="display -ml-1 bg-ivory px-2 text-2xl">{title}</legend>
      <div className="mt-2 grid gap-5">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[0.92rem] font-light">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#B69A65]" />
      {label}
    </label>
  );
}

function toggle<T>(arr: T[], v: T): T[] { return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]; }

export function PerfumeForm({
  initial, collections,
}: { initial: PerfumeInput; collections: { id: string; name: string }[] }) {
  const router = useRouter();
  const [s, setS] = useState<PerfumeInput>(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [fe, setFe] = useState<Record<string, string>>({});
  const set = <K extends keyof PerfumeInput>(k: K, v: PerfumeInput[K]) => setS((p) => ({ ...p, [k]: v }));

  const submit = (status: "draft" | "published") =>
    start(async () => {
      setError(""); setFe({});
      let res;
      try { res = await savePerfume({ ...s, status }); }
      catch { setError("Kaydedilemedi: sunucuya ulaşılamadı. Lütfen tekrar deneyin."); return; }
      if (res.ok) router.push(`/admin/parfumler?ok=${encodeURIComponent(res.message ?? "Kaydedildi.")}`);
      else { setError(res.error); setFe(res.fieldErrors ?? {}); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });

  const isNew = !initial.id;
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(s.status === "published" && !isNew ? "published" : "draft"); }} className="grid gap-6">
      {error && <p role="alert" className="border border-[#9b2c2c] px-4 py-3 text-[0.9rem] text-[#9b2c2c]">{error}</p>}

      <Section title="Temel bilgiler">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Parfüm adı" htmlFor="pf-name" required error={fe.name}>
            <input id="pf-name" className="a-input" value={s.name} maxLength={120}
              onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
          </Field>
          <Field label="Adres (slug)" htmlFor="pf-slug" required error={fe.slug} hint="Sitedeki adres: /parfumler/adres">
            <input id="pf-slug" className="a-input" value={s.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
          </Field>
          <Field label="Koleksiyon" htmlFor="pf-col">
            <select id="pf-col" className="a-input" value={s.collectionId} onChange={(e) => set("collectionId", e.target.value)}>
              <option value="">Seçilmedi</option>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Cinsiyet" htmlFor="pf-gender" error={fe.gender}>
            <select id="pf-gender" className="a-input" value={s.gender} onChange={(e) => set("gender", e.target.value as PerfumeInput["gender"])}>
              <option value="">Seçilmedi</option>
              {genderOptions.map((g) => <option key={g}>{g}</option>)}
            </select>
          </Field>
          <Field label="Hacim" htmlFor="pf-vol" hint="Örn. 50 ml. Konsantrasyon sitede Eau de Parfum olarak gösterilir.">
            <input id="pf-vol" className="a-input" value={s.volume} onChange={(e) => set("volume", e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap gap-6">
          <Check checked={s.isFeatured} onChange={(v) => set("isFeatured", v)} label="Ana sayfada öne çıkar" />
          <Check checked={s.isLimited} onChange={(v) => set("isLimited", v)} label="Limited Edition" />
        </div>
      </Section>

      <Section title="Tanıtım ve hikâye">
        <Field label="Kısa tanıtım" htmlFor="pf-tag" hint="Galeri kartında görünür.">
          <input id="pf-tag" className="a-input" value={s.tagline} onChange={(e) => set("tagline", e.target.value)} />
        </Field>
        <Field label="Koku karakteri" htmlFor="pf-desc">
          <textarea id="pf-desc" rows={3} className="a-input" value={s.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label="Koku hikâyesi" htmlFor="pf-story">
          <textarea id="pf-story" rows={5} className="a-input" value={s.story} onChange={(e) => set("story", e.target.value)} />
        </Field>
        <Field label="İlham kaynağı" htmlFor="pf-insp">
          <textarea id="pf-insp" rows={3} className="a-input" value={s.inspiration} onChange={(e) => set("inspiration", e.target.value)} />
        </Field>
        <Field label="Burun Notası" htmlFor="pf-nose" hint="Parfümörün kişisel yorumu. Detay sayfasında ve ana sayfada alıntı olarak görünür.">
          <textarea id="pf-nose" rows={4} className="a-input" value={s.noseNote} onChange={(e) => set("noseNote", e.target.value)} />
        </Field>
      </Section>

      <Section title="Koku yapısı">
        <Field label="Koku ailesi" error={fe.family}>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {familyOptions.map((f) => <Check key={f} label={f} checked={s.family.includes(f)} onChange={() => set("family", toggle(s.family, f))} />)}
          </div>
        </Field>
        <Check checked={s.hasPyramid} onChange={(v) => set("hasPyramid", v)} label="Klasik nota piramidi var (kapalıysa akor listesi kullanılır)" />
        {s.hasPyramid ? (
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Üst notalar" htmlFor="pf-top" hint="İlk hissedilen kokular. Yazıp Enter'a basın.">
              <TagInput id="pf-top" value={s.notes.top} onChange={(v) => set("notes", { ...s.notes, top: v })} />
            </Field>
            <Field label="Kalp notaları" htmlFor="pf-heart" hint="Parfümün ana karakteri.">
              <TagInput id="pf-heart" value={s.notes.heart} onChange={(v) => set("notes", { ...s.notes, heart: v })} />
            </Field>
            <Field label="Dip notalar" htmlFor="pf-base" hint="Derinlik ve kalıcı iz.">
              <TagInput id="pf-base" value={s.notes.base} onChange={(v) => set("notes", { ...s.notes, base: v })} />
            </Field>
          </div>
        ) : (
          <Field label="Akorlar" htmlFor="pf-acc" hint="Örn. Ambroxan (%13,5). Yazıp Enter'a basın.">
            <TagInput id="pf-acc" value={s.accords} onChange={(v) => set("accords", v)} />
          </Field>
        )}
      </Section>

      <Section title="Puanlar (0–10)">
        <p className="a-hint -mt-2">Boş bırakılan puan sitede gösterilmez.</p>
        <div className="grid gap-5 sm:grid-cols-3">
          {RATING_KEYS.map((k) => (
            <Field key={k} label={ratingLabels[k]} htmlFor={`pf-r-${k}`} error={fe[`rating_${k}`]}>
              <input id={`pf-r-${k}`} inputMode="numeric" className="a-input" value={s.ratings[k]}
                onChange={(e) => set("ratings", { ...s.ratings, [k]: e.target.value })} />
            </Field>
          ))}
        </div>
        <div>
          <span className="a-label">Ek puanlar</span>
          <p className="a-hint mb-3">Çiçeksilik, baharatlılık gibi bu parfüme özel puanlar.</p>
          {s.extraRatings.map((r, i) => (
            <div key={i} className="mb-2">
              <div className="flex gap-2">
                <input aria-label="Ek puan adı" placeholder="Ad" className="a-input" value={r.label}
                  onChange={(e) => set("extraRatings", s.extraRatings.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label="Ek puan değeri" placeholder="0–10" inputMode="numeric" className="a-input max-w-24" value={r.value}
                  onChange={(e) => set("extraRatings", s.extraRatings.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                <button type="button" aria-label="Ek puanı sil" className="a-btn a-btn-ghost a-btn-sm" onClick={() => set("extraRatings", s.extraRatings.filter((_, j) => j !== i))}>
                  <Trash2 size={15} aria-hidden />
                </button>
              </div>
              {fe[`extra_${i}`] && <p role="alert" className="a-error">{fe[`extra_${i}`]}</p>}
            </div>
          ))}
          <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => set("extraRatings", [...s.extraRatings, { label: "", value: "" }])}>
            <Plus size={15} aria-hidden /> Ek puan ekle
          </button>
        </div>
      </Section>

      <Section title="Kullanım">
        <Field label="Mevsim önerisi" error={fe.seasons}>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {seasonOptions.map((x) => <Check key={x} label={x} checked={s.seasons.includes(x)} onChange={() => set("seasons", toggle(s.seasons, x))} />)}
          </div>
        </Field>
        <Field label="Gündüz / gece">
          <div className="flex gap-6">
            {(["Gündüz", "Gece"] as const).map((x) => <Check key={x} label={x} checked={s.occasion.includes(x)} onChange={() => set("occasion", toggle(s.occasion, x))} />)}
          </div>
        </Field>
      </Section>

      <Section title="Fotoğraflar">
        <ImageField label="Ana fotoğraf" value={s.mainImage} onChange={(u) => set("mainImage", u)} />
        <div>
          <span className="a-label">Ek fotoğraflar (galeri)</span>
          <div className="grid gap-4">
            {s.galleryImages.map((g, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="grow">
                  <ImageField label={`Ek fotoğraf ${i + 1}`} value={g} onChange={(u) => set("galleryImages", u ? s.galleryImages.map((x, j) => (j === i ? u : x)) : s.galleryImages.filter((_, j) => j !== i))} />
                </div>
              </div>
            ))}
            <div>
              <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => set("galleryImages", [...s.galleryImages, ""])}>
                <Plus size={15} aria-hidden /> Fotoğraf alanı ekle
              </button>
            </div>
          </div>
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 border-t border-ink/15 bg-ivory/95 px-1 py-4 backdrop-blur">
        <button type="button" disabled={pending} className="a-btn a-btn-ghost" onClick={() => submit("draft")}>
          {pending ? "Kaydediliyor…" : isNew || s.status === "draft" ? "Taslak olarak kaydet" : "Taslağa al ve kaydet"}
        </button>
        <button type="button" disabled={pending} className="a-btn a-btn-gold" onClick={() => submit("published")}>
          {pending ? "Kaydediliyor…" : initial.status === "published" ? "Kaydet (yayında)" : "Yayınla"}
        </button>
        <span className="text-[0.8rem] font-light text-stone">Yayınlamak için koleksiyon, ana fotoğraf, cinsiyet, koku ailesi, mevsim, kısa tanıtım ve notalar gerekir.</span>
      </div>
    </form>
  );
}
