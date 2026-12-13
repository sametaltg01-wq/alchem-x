import type { Metadata } from "next";
import { PerfumeGallery } from "@/components/perfume/PerfumeGallery";
import { getAllPerfumes, getCollections } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Parfümler",
  description: "ALCHEMIX parfüm arşivi: koleksiyonlara, koku ailelerine ve mevsimlere göre filtreleyin.",
};

export default async function PerfumesPage() {
  const [perfumes, collections] = await Promise.all([getAllPerfumes(), getCollections()]);
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">Parfümler</h1>
        <p className="mt-6 max-w-lg font-light text-ink/75">
          Arşivdeki tüm parfümler. Nota, koku ailesi, mevsim ve yoğunluğa göre daraltın.
        </p>
      </section>
      <PerfumeGallery perfumes={perfumes} collections={collections} />
    </>
  );
}
