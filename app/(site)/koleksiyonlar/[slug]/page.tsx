import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PerfumeCard } from "@/components/site/PerfumeCard";
import { getCollectionBySlug, getCollections, getPerfumesByCollection } from "@/lib/queries";

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await getCollectionBySlug(params.slug);
  if (!c) return {};
  return {
    title: c.name,
    description: c.description || `ALCHEMIX ${c.name}.`,
    openGraph: { title: c.name, images: c.coverImage ? [{ url: c.coverImage }] : undefined },
  };
}

export default async function CollectionPage({ params }: { params: { slug: string } }) {
  const c = await getCollectionBySlug(params.slug);
  if (!c) notFound();
  const perfumes = await getPerfumesByCollection(c.slug);

  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-32 md:px-10 md:pb-20 md:pt-44">
        <Link href="/koleksiyonlar" className="underline-link text-[0.9rem] text-stone hover:text-ink">Koleksiyonlar</Link>
        <div className="mt-8 grid items-end gap-10 md:grid-cols-12">
          <div className={c.coverImage ? "md:col-span-6" : "md:col-span-12"}>
            <div className="h-px w-24 bg-gold" />
            <h1 className="display mt-8 text-[clamp(3rem,8vw,7.5rem)]">{c.name}</h1>
            {c.description && <p className="mt-6 max-w-lg font-light text-ink/80">{c.description}</p>}
            <p className="mt-6 text-[0.9rem] text-stone">{perfumes.length} parfüm</p>
          </div>
          {c.coverImage && (
            <div className="relative aspect-[4/3] w-full md:col-span-6">
              <Image src={c.coverImage} alt="" fill priority sizes="(min-width:768px) 48vw, 95vw" className="object-cover" />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        {perfumes.length === 0 ? (
          <div className="border-t border-ink/15 py-20">
            <p className="display text-4xl md:text-5xl">Bu koleksiyona henüz parfüm eklenmedi.</p>
            <Link href="/parfumler" className="underline-link mt-8 inline-block text-[0.95rem]">Tüm parfümler</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-14 border-t border-ink/15 pt-12 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
            {perfumes.map((p) => (
              <PerfumeCard key={p.id} perfume={p} ratio="aspect-[3/4]" sizes="(min-width:1024px) 22vw, (min-width:768px) 30vw, 48vw" />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
