import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuideArticle, getGuideArticles } from "@/lib/queries";

export async function generateStaticParams() {
  return (await getGuideArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getGuideArticle(params.slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary,
    openGraph: { title: a.title, description: a.summary, images: a.image ? [{ url: a.image }] : undefined },
  };
}

export default async function GuideArticlePage({ params }: { params: { slug: string } }) {
  const [a, all] = await Promise.all([getGuideArticle(params.slug), getGuideArticles()]);
  if (!a) notFound();
  const i = all.findIndex((x) => x.slug === a.slug);
  const next = all[(i + 1) % all.length];

  return (
    <article className="mx-auto max-w-[1500px] px-5 pb-28 pt-32 md:px-10 md:pt-44">
      <Link href="/koku-rehberi" className="underline-link text-[0.9rem] text-stone hover:text-ink">Koku rehberi</Link>
      <div className="mt-8 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="h-px w-24 bg-gold" />
          <h1 className="display mt-8 text-[clamp(2.8rem,6.5vw,6rem)]">{a.title}</h1>
          <p className="serif-body mt-6 max-w-xl text-2xl italic text-ink/80">{a.summary}</p>
        </div>
        {a.image && (
          <div className="relative aspect-[4/3] w-full md:col-span-4 md:col-start-9">
            <Image src={a.image} alt="" fill priority sizes="(min-width:768px) 30vw, 95vw" className="object-cover" />
          </div>
        )}
      </div>

      <div className="mt-20 max-w-2xl md:ml-[calc(100%/12*2)]">
        {a.sections.map((s, idx) => (
          <section key={idx} className="mb-12">
            {s.heading && <h2 className="display text-4xl">{s.heading}</h2>}
            {s.body.map((para, j) => (
              <p key={j} className="serif-body mt-4 text-[1.3rem] text-ink/90">{para}</p>
            ))}
          </section>
        ))}
      </div>

      {next && next.slug !== a.slug && (
        <div className="mt-20 border-t border-ink/15 pt-10">
          <p className="text-[0.9rem] font-light text-stone">Sıradaki konu</p>
          <Link href={`/koku-rehberi/${next.slug}`} className="display mt-2 block text-4xl hover:text-gold md:text-5xl">
            {next.title}
          </Link>
        </div>
      )}
    </article>
  );
}
