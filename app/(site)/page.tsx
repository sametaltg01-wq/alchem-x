import Image from "next/image";
import Link from "next/link";
import { PerfumeCard } from "@/components/site/PerfumeCard";
import { ArticleCard } from "@/components/site/JournalList";
import {
  countPerfumesInCollection,
  getCollections,
  getArticleCategories,
  getArticles,
  getFeaturedPerfumes,
  getSettings,
  getNewestPerfumes,
} from "@/lib/queries";
import { site } from "@/lib/site";

const journalCategories = [
  "Fragrance Notes",
  "The Art of Perfumery",
  "Olfactory Stories",
  "Behind Alchemix",
  "Fragrance Guide",
];

export default async function HomePage() {
  const [featured, newest, collections, latestArticles, articleCats, settings] = await Promise.all([
    getFeaturedPerfumes(),
    getNewestPerfumes(4),
    getCollections(),
    getArticles(),
    getArticleCategories(),
    getSettings(),
  ]);
  const collection = collections.find((c) => c.coverImage);
  const collectionCount = collection ? await countPerfumesInCollection(collection.slug) : 0;
  const quoted = featured.find((p) => p.noseNote.trim() !== "");
  const collectionName = (slug: string) => collections.find((c) => c.slug === slug)?.name;

  return (
    <>
      {/* 1–3. Açılış: tek ve büyük editoryal görsel, motto */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-ivory">
        <div className="absolute inset-y-0 right-0 -z-10 w-full md:w-[46%]">
          <Image
            src={settings.heroImage || "/images/martini.webp"}
            alt="ALCHEMIX Martini Eau de Parfum şişesi, elma, portakal kabuğu ve buz parçalarıyla"
            fill
            priority
            sizes="(min-width:768px) 46vw, 100vw"
            className="hero-img object-cover object-[72%_50%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/10 md:bg-[linear-gradient(to_right,#111111_0%,rgba(17,17,17,0)_28%)]" />
        </div>
        <div className="mx-auto w-full max-w-[1500px] px-5 pb-16 pt-32 md:px-10 md:pb-24">
          <div className="md:max-w-[54%]">
            <div className="hero-line h-px w-24 bg-gold md:w-40" />
            <h1 className="display mt-8 text-[clamp(3rem,5.8vw,6.4rem)]">
              <span className="hero-1 block">{settings.brand.mottoLine1 || site.motto[0]}</span>
              <span className="hero-2 block">{settings.brand.mottoLine2 || site.motto[1]}</span>
            </h1>
            <p className="hero-3 mt-8 max-w-md text-[0.95rem] font-light text-ivory/80">
              Kokteyl barlarının ritmini kokuya çeviren niş parfümler.
            </p>
            <Link href="/parfumler" className="underline-link hero-3 mt-8 inline-block text-[0.95rem] text-gold">
              Parfümleri keşfet
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Kısa marka tanıtımı */}
      <section className="mx-auto max-w-[1500px] px-5 py-28 md:px-10 md:py-40">
        <div className="grid items-end gap-14 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="display text-[clamp(2rem,4.6vw,4.4rem)]">
              Koku, bir laboratuvarın titizliğiyle bir bar masasının sıcaklığı arasında doğar.
            </p>
            <p className="mt-10 max-w-lg text-[1.02rem] font-light text-ink/80">
              ALCHEMIX, her parfümü bir kokteylin hikâyesi olarak kurar: ilk yudumdaki parlaklık, ortadaki karakter,
              bardak boşaldıktan sonra tende kalan iz.
            </p>
          </div>
          <div className="relative aspect-[4/5] w-full md:col-span-4 md:col-start-9">
            <Image
              src="/images/ham-madde-baharat.webp"
              alt="Bergamot, tarçın, vanilya, tütün yaprağı ve odun parçaları"
              fill
              sizes="(min-width:768px) 30vw, 90vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 5. Öne çıkan parfümler (panelden seçilir) */}
      {featured.length > 0 && (
        <section className="bg-cream/60 py-24 md:py-36" aria-labelledby="one-cikan">
          <div className="mx-auto max-w-[1500px] px-5 md:px-10">
            <div className="flex items-end justify-between gap-6">
              <h2 id="one-cikan" className="display text-[clamp(2.4rem,6vw,5.5rem)]">Öne çıkanlar</h2>
              <Link href="/parfumler" className="underline-link hidden text-[0.95rem] md:inline-block">
                Tüm arşiv
              </Link>
            </div>
            <div className="mt-16 grid gap-16 md:grid-cols-12 md:gap-x-10">
              {featured.slice(0, 3).map((p, i) => (
                <div
                  key={p.id}
                  className={
                    i === 0
                      ? "md:col-span-6"
                      : i === 1
                      ? "md:col-span-5 md:col-start-8 md:mt-40"
                      : "md:col-span-6 md:col-start-3 md:mt-4"
                  }
                >
                  <PerfumeCard perfume={p} collectionName={collectionName(p.collectionSlug)} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Burun Notası */}
      {quoted && (
        <section className="bg-ink py-28 text-ivory md:py-40">
          <div className="mx-auto grid max-w-[1500px] gap-10 px-5 md:grid-cols-12 md:px-10">
            <div className="md:col-span-3">
              <div className="h-px w-16 bg-gold" />
              <p className="mt-6 text-[0.95rem] font-light text-gold">Burun Notası</p>
              <p className="mt-1 text-[0.95rem] font-light text-ivory/70">{quoted.name}</p>
            </div>
            <blockquote className="md:col-span-8 md:col-start-5">
              <p className="display text-[clamp(1.9rem,4vw,3.6rem)] italic">{quoted.noseNote}</p>
              <Link
                href={`/parfumler/${quoted.slug}`}
                className="underline-link mt-10 inline-block text-[0.95rem] text-gold"
              >
                {quoted.name} detayları
              </Link>
            </blockquote>
          </div>
        </section>
      )}

      {/* 6. Koleksiyon */}
      {collection && collection.coverImage && (
        <section className="relative isolate overflow-hidden" aria-labelledby="koleksiyon">
          <div className="relative min-h-[80svh]">
            <Image
              src={collection.coverImage}
              alt="Cam kaplar ve parfüm şişeleriyle dolu bir atölye masası"
              fill
              sizes="100vw"
              className="-z-10 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/95 via-ink/55 to-ink/10" />
            <div className="mx-auto flex min-h-[80svh] max-w-[1500px] items-end px-5 pb-14 md:px-10 md:pb-20">
              <div className="max-w-xl text-ivory">
                <p className="text-[0.95rem] font-light text-gold">{collectionCount} parfüm</p>
                <h2 id="koleksiyon" className="display mt-2 text-[clamp(2.6rem,7vw,6.5rem)]">
                  {collection.name}
                </h2>
                {collection.description && (
                  <p className="mt-5 text-[1rem] font-light text-ivory/85">{collection.description}</p>
                )}
                <Link href={`/koleksiyonlar/${collection.slug}`} className="underline-link mt-8 inline-block text-[0.95rem] text-gold">
                  Koleksiyonu incele
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Yeni eklenenler */}
      {newest.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 py-24 md:px-10 md:py-36" aria-labelledby="yeni">
          <h2 id="yeni" className="display text-[clamp(2.4rem,6vw,5.5rem)]">Yeni eklenenler</h2>
          <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-4 md:gap-x-8">
            {newest.map((p) => (
              <PerfumeCard
                key={p.id}
                perfume={p}
                ratio="aspect-[3/4]"
                sizes="(min-width:768px) 22vw, 45vw"
              />
            ))}
          </div>
        </section>
      )}

      {/* 8. Journal */}
      <section className="border-t border-ink/15" aria-labelledby="journal">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
          <div className="md:col-span-5">
            <h2 id="journal" className="display text-[clamp(2.4rem,6vw,5.5rem)]">Journal</h2>
            <p className="mt-6 max-w-sm text-[1rem] font-light text-ink/80">
              Parfüm kültürü, koku hikâyeleri ve atölyeden notlar.{latestArticles.length === 0 && " İlk yazılar hazırlanıyor."}
            </p>
            <Link href="/journal" className="underline-link mt-8 inline-block text-[0.95rem]">Journal sayfası</Link>
          </div>
          {latestArticles.length > 0 ? (
            <div className="grid gap-10 sm:grid-cols-2 md:col-span-6 md:col-start-7">
              {latestArticles.slice(0, 2).map((a) => (
                <ArticleCard key={a.id} article={a} categories={articleCats} />
              ))}
            </div>
          ) : (
            <ul className="md:col-span-6 md:col-start-7">
              {journalCategories.map((c) => (
                <li key={c} className="border-b border-ink/15 py-5 first:border-t">
                  <span className="display text-3xl md:text-4xl">{c}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 9. Koku rehberi */}
      <section className="bg-cream/60" aria-labelledby="rehber">
        <div className="mx-auto grid max-w-[1500px] items-center gap-12 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
          <div className="relative aspect-[16/10] w-full md:col-span-7">
            <Image
              src="/images/atolye-parfumor.webp"
              alt="Bir parfümör masasında kokulu kâğıt şeritleri koklarken"
              fill
              sizes="(min-width:768px) 55vw, 95vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <h2 id="rehber" className="display text-[clamp(2.4rem,5vw,4.6rem)]">Koku rehberi</h2>
            <p className="mt-6 text-[1rem] font-light text-ink/80">
              Mevsime ve ana göre parfüm seçimi, nota ve koku aileleri, yoğunluk ile kalıcılığın farkı, parfümü doğru
              sıkmanın yolu.
            </p>
            <Link href="/koku-rehberi" className="underline-link mt-8 inline-block text-[0.95rem]">
              Rehbere git
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Marka hikâyesi */}
      <section className="mx-auto max-w-[1500px] px-5 py-28 md:px-10 md:py-44" aria-labelledby="hikaye">
        <div className="grid items-start gap-12 md:grid-cols-12">
          <div className="relative aspect-square w-full md:col-span-4">
            <Image
              src="/images/ham-madde-gul.webp"
              alt="Kuru gül tomurcukları, kakule, limon dilimi ve vanilya çubukları"
              fill
              sizes="(min-width:768px) 30vw, 90vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <h2 id="hikaye" className="display text-[clamp(2.2rem,5vw,4.6rem)]">
              Sanat koku verir, bilim onu kalıcı kılar.
            </h2>
            <p className="mt-8 max-w-xl text-[1.02rem] font-light text-ink/80">
              ALCHEMIX&apos;in hikâyesi atölyede, nota nota yazılıyor. Marka hikâyesinin tamamı yakında Hakkımızda
              sayfasında olacak.
            </p>
            <Link href="/hakkimizda" className="underline-link mt-8 inline-block text-[0.95rem]">Hakkımızda</Link>
          </div>
        </div>
      </section>
    </>
  );
}
