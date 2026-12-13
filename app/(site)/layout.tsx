import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SeedBanner } from "@/components/site/SeedBanner";
import { Tracker } from "@/components/site/Tracker";
import { getSettings } from "@/lib/queries";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header logoUrl={settings.brand.logoUrl} />
      <main>{children}</main>
      <Footer />
      <SeedBanner />
      <Tracker />
    </>
  );
}
