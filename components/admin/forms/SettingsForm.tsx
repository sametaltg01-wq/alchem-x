"use client";

import { useState } from "react";
import { saveSettings } from "@/lib/admin/actions/settings";
import type { SettingsInput } from "@/lib/admin/types";
import { Field } from "../ui";
import { ImageField } from "../ImageField";
import { useSaver } from "./useSaver";

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [s, setS] = useState(initial);
  const { pending, error, fe, okMsg, run } = useSaver(null);
  const set = <K extends keyof SettingsInput>(k: K, v: SettingsInput[K]) => setS((p) => ({ ...p, [k]: v }));
  const card = "a-card grid gap-5";
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveSettings(s)); }} className="grid max-w-3xl gap-6">
      {error && <p role="alert" className="border border-[#9b2c2c] px-4 py-3 text-[0.9rem] text-[#9b2c2c]">{error}</p>}
      {okMsg && <p role="status" className="border border-gold px-4 py-3 text-[0.9rem]">{okMsg}</p>}

      <fieldset className={card}>
        <legend className="display bg-ivory px-2 text-2xl">Marka</legend>
        <ImageField label="Logo (isteğe bağlı)" value={s.logo} onChange={(u) => set("logo", u)} hint="Boşsa ALCHEMIX yazı logosu kullanılır." />
        <Field label="Motto, ilk satır" htmlFor="s-m1"><input id="s-m1" className="a-input" value={s.motto1} placeholder="The Art of Scent." onChange={(e) => set("motto1", e.target.value)} /></Field>
        <Field label="Motto, ikinci satır" htmlFor="s-m2"><input id="s-m2" className="a-input" value={s.motto2} placeholder="The Science of Alchemy." onChange={(e) => set("motto2", e.target.value)} /></Field>
        <ImageField label="Ana sayfa açılış görseli" value={s.heroImage} onChange={(u) => set("heroImage", u)} hint="Dikey (portre) görseller en iyi sonucu verir." />
      </fieldset>

      <fieldset className={card}>
        <legend className="display bg-ivory px-2 text-2xl">Hakkımızda</legend>
        <Field label="Marka hikâyesi" htmlFor="s-about"><textarea id="s-about" rows={8} className="a-input" value={s.about} onChange={(e) => set("about", e.target.value)} /></Field>
        <Field label="Tasarım anlayışı" htmlFor="s-design"><textarea id="s-design" rows={6} className="a-input" value={s.designPhilosophy} onChange={(e) => set("designPhilosophy", e.target.value)} /></Field>
      </fieldset>

      <fieldset className={card}>
        <legend className="display bg-ivory px-2 text-2xl">İletişim ve footer</legend>
        <Field label="Adres" htmlFor="s-addr"><input id="s-addr" className="a-input" value={s.address} onChange={(e) => set("address", e.target.value)} /></Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Telefon" htmlFor="s-phone"><input id="s-phone" className="a-input" value={s.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
          <Field label="E-posta" htmlFor="s-mail" error={fe.email}><input id="s-mail" type="email" className="a-input" value={s.email} onChange={(e) => set("email", e.target.value)} /></Field>
        </div>
        <Field label="Footer metni" htmlFor="s-foot" hint="Boşsa motto gösterilir."><input id="s-foot" className="a-input" value={s.footerText} onChange={(e) => set("footerText", e.target.value)} /></Field>
      </fieldset>

      <fieldset className={card}>
        <legend className="display bg-ivory px-2 text-2xl">SEO varsayılanları</legend>
        <Field label="Site başlığı" htmlFor="s-st" error={fe.seoTitle} hint={`${s.seoTitle.length}/70`}><input id="s-st" className="a-input" value={s.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} /></Field>
        <Field label="Site açıklaması" htmlFor="s-sd" error={fe.seoDescription} hint={`${s.seoDescription.length}/170`}><textarea id="s-sd" rows={2} className="a-input" value={s.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} /></Field>
        <ImageField label="Varsayılan paylaşım görseli (Open Graph)" value={s.seoOgImage} onChange={(u) => set("seoOgImage", u)} />
      </fieldset>

      <div><button className="a-btn a-btn-gold" disabled={pending}>{pending ? "Kaydediliyor…" : "Ayarları kaydet"}</button></div>
    </form>
  );
}
