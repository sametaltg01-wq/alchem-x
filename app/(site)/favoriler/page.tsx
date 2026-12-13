import type { Metadata } from "next";
import { FavoritesView } from "@/components/perfume/FavoritesView";
import { getAllPerfumes, getCollections } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Favoriler",
  robots: { index: false },
};

export default async function FavoritesPage() {
  const [perfumes, collections] = await Promise.all([getAllPerfumes(), getCollections()]);
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">Favoriler</h1>
        <p className="mt-6 max-w-lg font-light text-ink/75">
          Beğendiğiniz parfümler bu cihazın tarayıcısında saklanır. Üyelik gerekmez.
        </p>
      </section>
      <FavoritesView perfumes={perfumes} collections={collections} />
    </>
  );
}
