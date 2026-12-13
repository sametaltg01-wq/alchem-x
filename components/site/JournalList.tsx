import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Article, ArticleCategory } from "@/lib/types";

export function CategoryNav({ categories, active }: { categories: ArticleCategory[]; active?: string }) {
  const item = (href: string, label: string, on: boolean) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={on ? "page" : undefined}
        className={`block border px-4 py-2 text-[0.92rem] font-light transition-colors ${
          on ? "border-ink bg-ink text-ivory" : "border-ink/25 hover:border-gold"
        }`}
      >
        {label}
      </Link>
    </li>
  );
  return (
    <nav aria-label="Journal kategorileri">
      <ul className="flex flex-wrap gap-2">
        {item("/journal", "Tümü", !active)}
        {categories.map((c) => item(`/journal/kategori/${c.slug}`, c.name, active === c.slug))}
      </ul>
    </nav>
  );
}

export function ArticleCard({ article, categories, large = false }: { article: Article; categories: ArticleCategory[]; large?: boolean }) {
  const cat = categories.find((c) => c.slug === article.categorySlug)?.name;
  return (
    <Link href={`/journal/${article.slug}`} className="img-zoom group block">
      <div className={`relative w-full overflow-hidden bg-night ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        {article.coverImage && (
          <Image
            src={article.coverImage}
            alt=""
            fill
            sizes={large ? "(min-width:768px) 60vw, 95vw" : "(min-width:768px) 30vw, 95vw"}
            className="object-cover"
            loading="lazy"
          />
        )}
      </div>
      <p className="mt-5 text-[0.85rem] text-stone">
        {cat}{cat ? ", " : ""}{formatDate(article.publishedAt)}
      </p>
      <h3 className={`display mt-2 transition-colors group-hover:text-gold ${large ? "text-4xl md:text-5xl" : "text-3xl"}`}>{article.title}</h3>
      {article.summary && <p className="mt-3 max-w-xl font-light text-ink/80">{article.summary}</p>}
    </Link>
  );
}

export function JournalIndex({
  articles, categories, active,
}: { articles: Article[]; categories: ArticleCategory[]; active?: string }) {
  const name = categories.find((c) => c.slug === active)?.name;
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-12 pt-36 md:px-10 md:pb-16 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">{name ?? "Journal"}</h1>
        <p className="mt-6 max-w-lg font-light text-ink/75">
          Parfüm kültürü, koku hikâyeleri ve atölyeden notlar.
        </p>
        <div className="mt-10"><CategoryNav categories={categories} active={active} /></div>
      </section>
      <section className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        {articles.length === 0 ? (
          <div className="border-t border-ink/15 py-20">
            <p className="display text-4xl md:text-5xl">
              {active ? "Bu kategoride henüz yazı yok." : "İlk yazılar hazırlanıyor."}
            </p>
            <p className="mt-5 max-w-md font-light text-ink/75">Yayınlanan yazılar burada listelenir.</p>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-16 border-t border-ink/15 pt-12 md:grid-cols-12">
            {articles.map((a, i) => (
              <div key={a.id} className={i === 0 ? "md:col-span-12 lg:col-span-8" : "md:col-span-6 lg:col-span-4"}>
                <ArticleCard article={a} categories={categories} large={i === 0} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
