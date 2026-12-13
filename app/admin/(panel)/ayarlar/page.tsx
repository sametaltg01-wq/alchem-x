import { SettingsForm } from "@/components/admin/forms/SettingsForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { mapSettings } from "@/lib/db/mappers";

export const metadata = { title: "Site ayarları" };

export default async function SettingsAdmin() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("key, value");
  if (error) throw new Error(`Ayarlar alınamadı: ${error.message}`);
  const s = mapSettings((data ?? []) as { key: string; value: unknown }[]);
  return (
    <>
      <PageHeader title="Site ayarları" />
      <SettingsForm initial={{
        logo: s.brand.logoUrl, motto1: s.brand.mottoLine1, motto2: s.brand.mottoLine2, heroImage: s.heroImage,
        about: s.about, designPhilosophy: s.designPhilosophy,
        address: s.contact.address, phone: s.contact.phone, email: s.contact.email,
        footerText: s.footerText, seoTitle: s.seo.title, seoDescription: s.seo.description, seoOgImage: s.seo.ogImage,
      }} />
    </>
  );
}
