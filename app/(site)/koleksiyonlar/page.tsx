import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { countPerfumesInCollection, getCollections } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Koleksiyonlar",
  description: "ALCHEMIX koleksiyonları.",
};

export default async function CollectionsPage() {
  const collections = await getCollections();
  const counts = await Promise.all(collections.map((c) => countPerfumesInCollection(c.slug)));
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">Koleksiyonlar</h1>
      </section>
      <section className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        {collections.length === 0 ? (
          <div className="border-t border-ink/15 py-20"><p className="display text-4xl md:text-5xl">Koleksiyonlar hazırlanıyor.</p></div>
        ) : (
          <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {collections.map((c, i) => (
              <li key={c.slug}>
                <Link href={`/koleksiyonlar/${c.slug}`} className="img-zoom group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-night">
                    {c.coverImage ? (
                      <Image src={c.coverImage} alt="" fill sizes="(min-width:768px) 48vw, 95vw" className="object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center border border-gold/30 text-stone">Kapak görseli yakında</div>
                    )}
                  </div>
                  <p className="mt-5 text-[0.85rem] text-stone">{counts[i]} parfüm</p>
                  <h2 className="display mt-1 text-4xl transition-colors group-hover:text-gold md:text-5xl">{c.name}</h2>
                  {c.description && <p className="mt-3 max-w-md font-light text-ink/80">{c.description}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
