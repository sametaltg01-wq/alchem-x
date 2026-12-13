import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageGallery } from "@/components/perfume/ImageGallery";
import { PerfumeActions } from "@/components/perfume/PerfumeActions";
import { NotePyramid } from "@/components/perfume/NotePyramid";
import { RatingBar } from "@/components/perfume/RatingBar";
import { getAllPerfumes, getCollections, getPerfumeBySlug } from "@/lib/queries";

export async function generateStaticParams() {
  return (await getAllPerfumes()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getPerfumeBySlug(params.slug);
  if (!p) return {};
  const description = p.tagline || p.description || `${p.name}, ALCHEMIX Eau de Parfum.`;
  return {
    title: p.name,
    description,
    openGraph: { title: p.name, description, images: p.mainImage ? [{ url: p.mainImage }] : undefined },
  };
}

export default async function PerfumePage({ params }: { params: { slug: string } }) {
  const [p, collections] = await Promise.all([getPerfumeBySlug(params.slug), getCollections()]);
  if (!p) notFound();

  const collection = collections.find((c) => c.slug === p.collectionSlug);
  const images = [p.mainImage, ...p.galleryImages].filter((x): x is string => !!x);

  const facts: [string, string][] = [
    ["Koleksiyon", collection?.name ?? ""],
    ["Konsantrasyon", "Eau de Parfum"],
    ["Hacim", p.volume ?? ""],
    ["Cinsiyet", p.gender ?? ""],
    ["Koku ailesi", p.family.join(", ")],
    ["Mevsim", p.seasons.join(", ")],
    ["Kullanım", p.occasion.join(" ve ")],
  ];

  const bars: { label: string; value: number | null }[] = [
    { label: "Tatlılık", value: p.ratings.sweetness },
    { label: "Ferahlık", value: p.ratings.freshness },
    { label: "Odunsuluk", value: p.ratings.woodiness },
    { label: "Yoğunluk", value: p.ratings.intensity },
    { label: "Kalıcılık", value: p.ratings.longevity },
    { label: "Yayılım", value: p.ratings.projection },
    ...p.extraRatings,
  ];
  const shownBars = bars.filter((b): b is { label: string; value: number } => b.value !== null);

  const sections: [string, string][] = [
    ["Koku karakteri", p.description],
    ["Koku hikâyesi", p.story],
    ["İlham kaynağı", p.inspiration],
  ];

  return (
    <>
      <article className="mx-auto max-w-[1500px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
        <Link href="/parfumler" className="underline-link text-[0.9rem] text-stone hover:text-ink">Tüm parfümler</Link>

        <div className="mt-8 grid gap-12 md:grid-cols-12 md:gap-x-14">
          <div className="md:col-span-6">
            <div className="md:sticky md:top-28">
              <ImageGallery name={p.name} images={images} />
            </div>
          </div>

          <div className="md:col-span-6 md:pt-6">
            {p.isLimited && <p className="text-[0.9rem] font-light text-gold">Limited Edition</p>}
            <h1 className="display text-[clamp(3rem,7vw,6.5rem)]">{p.name}</h1>
            {p.tagline && <p className="serif-body mt-4 text-2xl italic text-ink/80">{p.tagline}</p>}
            <PerfumeActions perfume={p} variant="text" />

            <dl className="mt-12 border-t border-ink/15">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-8 border-b border-ink/15 py-4">
                  <dt className="text-[0.92rem] font-light text-stone">{k}</dt>
                  <dd className="text-right text-[0.98rem]">{v}</dd>
                </div>
              ))}
            </dl>

            {!p.hasPyramid && p.accords.length > 0 && (
              <div className="mt-12">
                <h2 className="display text-3xl">Akorlar</h2>
                <p className="mt-2 text-[0.9rem] font-light text-stone">Bu parfümün klasik bir nota piramidi yoktur.</p>
                <ul className="mt-4">
                  {p.accords.map((a) => (
                    <li key={a} className="border-b border-ink/15 py-3 serif-body text-[1.25rem] italic">{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {shownBars.length > 0 && (
              <div className="mt-12">
                <h2 className="display text-3xl">Koku profili</h2>
                <div className="mt-6 grid gap-6">
                  {shownBars.map((b) => <RatingBar key={b.label} label={b.label} value={b.value} />)}
                </div>
              </div>
            )}

            {sections.filter(([, t]) => t.trim()).map(([title, text]) => (
              <div key={title} className="mt-12">
                <h2 className="display text-3xl">{title}</h2>
                <p className="mt-4 max-w-xl whitespace-pre-line font-light text-ink/85">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </article>

      <NotePyramid perfume={p} />

      {p.noseNote.trim() && (
        <section aria-labelledby="burun-notasi" className="bg-cream/60 py-24 md:py-36">
          <div className="mx-auto grid max-w-[1500px] gap-10 px-5 md:grid-cols-12 md:px-10">
            <div className="md:col-span-3">
              <div className="h-px w-16 bg-gold" />
              <h2 id="burun-notasi" className="mt-6 text-[0.95rem] font-light text-ink/70">Burun Notası</h2>
            </div>
            <p className="display text-[clamp(1.8rem,3.6vw,3.2rem)] italic md:col-span-8 md:col-start-5">{p.noseNote}</p>
          </div>
        </section>
      )}
    </>
  );
}
