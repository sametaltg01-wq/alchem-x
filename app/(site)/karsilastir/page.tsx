import type { Metadata } from "next";
import { CompareView } from "@/components/perfume/CompareView";
import { getAllPerfumes, getCollections } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Koku karşılaştırma",
  description: "En fazla üç ALCHEMIX parfümünü notalarına ve puanlarına göre yan yana karşılaştırın.",
};

export default async function ComparePage() {
  const [perfumes, collections] = await Promise.all([getAllPerfumes(), getCollections()]);
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">Karşılaştır</h1>
        <p className="mt-6 max-w-lg font-light text-ink/75">
          En fazla üç parfümü yan yana koyun: notalar, yoğunluk, tatlılık, kalıcılık ve kullanım zamanı.
        </p>
      </section>
      <CompareView perfumes={perfumes} collections={collections} />
    </>
  );
}
