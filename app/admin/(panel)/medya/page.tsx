import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Medya kütüphanesi" };

export default async function MediaAdmin() {
  const { supabase } = await requireAdmin();
  const [p, c, a, g, s] = await Promise.all([
    supabase.from("perfumes").select("main_image, gallery_images"),
    supabase.from("collections").select("cover_image"),
    supabase.from("articles").select("cover_image"),
    supabase.from("guide_articles").select("image"),
    supabase.from("site_settings").select("value"),
  ]);
  const used = JSON.stringify([p.data, c.data, a.data, g.data, s.data]);
  return (
    <>
      <PageHeader title="Medya kütüphanesi" />
      <MediaLibrary usedText={used} />
    </>
  );
}
