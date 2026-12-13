"use server";

import { adminAction, dbErrorMessage, fail, refreshSite } from "../auth";
import type { ActionResult, SettingsInput } from "../types";
import { validateSettings } from "../validate";

export async function saveSettings(i: SettingsInput): Promise<ActionResult> {
  return adminAction(async ({ supabase }) => {
    const v = validateSettings(i);
    if (Object.keys(v.errors).length) return fail("Formda düzeltilmesi gereken alanlar var.", v.errors);
    const t = (s: string) => s.trim();
    const rows = [
      { key: "brand", value: { logo: t(i.logo), motto1: t(i.motto1), motto2: t(i.motto2) } },
      { key: "home", value: { hero_image: t(i.heroImage) } },
      { key: "about", value: t(i.about) },
      { key: "design_philosophy", value: t(i.designPhilosophy) },
      { key: "contact", value: { address: t(i.address), phone: t(i.phone), email: t(i.email) } },
      { key: "footer", value: { text: t(i.footerText) } },
      { key: "seo", value: { title: t(i.seoTitle), description: t(i.seoDescription), og_image: t(i.seoOgImage) } },
    ];
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) return fail(dbErrorMessage(error));
    refreshSite();
    return { ok: true, message: "Site ayarları kaydedildi." };
  });
}
