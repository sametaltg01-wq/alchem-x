import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getGuideArticles } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Koku rehberi",
  description: "Mevsime ve ana göre parfüm seçimi, notalar, koku aileleri, yoğunluk, kalıcılık ve doğru kullanım.",
};

export default async function GuidePage() {
  const articles = await getGuideArticles();
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">Koku rehberi</h1>
        <p className="mt-6 max-w-lg font-light text-ink/75">
          Parfümü anlamak için kısa, sade başlıklar. İstediğiniz konudan başlayın.
        </p>
      </section>
      <section className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        {articles.length === 0 ? (
          <div className="border-t border-ink/15 py-20">
            <p className="display text-4xl md:text-5xl">Rehber içerikleri hazırlanıyor.</p>
          </div>
        ) : (
          <ul className="border-t border-ink/15">
            {articles.map((a) => (
              <li key={a.slug} className="border-b border-ink/15">
                <Link href={`/koku-rehberi/${a.slug}`} className="group grid items-center gap-6 py-8 md:grid-cols-12 md:py-10">
                  <h2 className="display text-[clamp(2rem,4vw,3.6rem)] transition-colors group-hover:text-gold md:col-span-6">
                    {a.title}
                  </h2>
                  <p className="font-light text-ink/75 md:col-span-4">{a.summary}</p>
                  {a.image && (
                    <div className="relative hidden aspect-[4/3] md:col-span-2 md:block">
                      <Image src={a.image} alt="" fill sizes="16vw" className="object-cover" loading="lazy" />
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
