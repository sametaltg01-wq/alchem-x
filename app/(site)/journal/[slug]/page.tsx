import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/site/ArticleBody";
import { formatDate } from "@/lib/format";
import { getArticle, getArticleCategories, getArticles } from "@/lib/queries";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getArticle(params.slug);
  if (!a) return {};
  const title = a.seoTitle || a.title;
  const description = a.seoDescription || a.summary;
  return {
    title,
    description,
    openGraph: {
      title, description, type: "article", publishedTime: a.publishedAt,
      images: a.coverImage ? [{ url: a.coverImage }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const [a, categories] = await Promise.all([getArticle(params.slug), getArticleCategories()]);
  if (!a) notFound();
  const cat = categories.find((c) => c.slug === a.categorySlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.seoTitle || a.title,
    description: a.seoDescription || a.summary,
    datePublished: a.publishedAt,
    image: a.coverImage ?? undefined,
    publisher: { "@type": "Organization", name: "ALCHEMIX" },
  };

  return (
    <article className="pb-28 pt-28 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <Link href="/journal" className="underline-link text-[0.9rem] text-stone hover:text-ink">Journal</Link>
        <p className="mt-10 text-[0.9rem] text-stone">
          {cat && <Link href={`/journal/kategori/${cat.slug}`} className="hover:text-gold">{cat.name}</Link>}
          {cat ? ", " : ""}{formatDate(a.publishedAt)}
        </p>
        <h1 className="display mt-4 max-w-5xl text-[clamp(2.8rem,7vw,6.5rem)]">{a.title}</h1>
        {a.summary && <p className="serif-body mt-6 max-w-2xl text-2xl italic text-ink/80">{a.summary}</p>}
      </div>

      {a.coverImage && (
        <div className="relative mx-auto mt-14 aspect-[16/9] w-full max-w-[1500px]">
          <Image src={a.coverImage} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
      )}

      <div className="mx-auto mt-16 max-w-2xl px-5 md:px-0">
        <ArticleBody content={a.content} />
      </div>
    </article>
  );
}
