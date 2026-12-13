"use client";

import Link from "next/link";
import { PerfumeCard } from "@/components/site/PerfumeCard";
import { useFavorites } from "@/lib/useIdList";
import type { Collection, Perfume } from "@/lib/types";

export function FavoritesView({ perfumes, collections }: { perfumes: Perfume[]; collections: Collection[] }) {
  const { ids, mounted, clear } = useFavorites();
  const list = ids.map((id) => perfumes.find((p) => p.id === id)).filter((p): p is Perfume => !!p);

  if (!mounted) return <div className="mx-auto min-h-[40vh] max-w-[1500px] px-5 md:px-10" aria-busy="true" />;

  if (list.length === 0) {
    return (
      <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        <div className="border-t border-ink/15 py-20">
          <p className="display text-4xl md:text-5xl">Henüz favori yok.</p>
          <p className="mt-5 max-w-md font-light text-ink/75">
            Parfüm kartlarındaki kalp simgesine dokunarak favori listenizi oluşturun.
          </p>
          <Link href="/parfumler" className="underline-link mt-8 inline-block text-[0.95rem]">Parfümlere göz at</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <div className="flex items-center justify-between border-b border-ink/15 pb-5">
        <p aria-live="polite" className="text-[0.9rem] font-light text-stone">{list.length} parfüm</p>
        <button type="button" onClick={clear} className="underline-link text-[0.9rem]">Listeyi temizle</button>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
        {list.map((p) => (
          <PerfumeCard
            key={p.id}
            perfume={p}
            ratio="aspect-[3/4]"
            sizes="(min-width:1024px) 22vw, (min-width:768px) 30vw, 48vw"
            collectionName={collections.find((c) => c.slug === p.collectionSlug)?.name}
          />
        ))}
      </div>
    </div>
  );
}
