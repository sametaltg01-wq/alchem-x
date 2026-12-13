"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { COMPARE_MAX, useCompare } from "@/lib/useIdList";
import type { Collection, Perfume } from "@/lib/types";

const dash = <span className="text-stone">—</span>;

function Score({ value }: { value: number | null }) {
  if (value === null) return dash;
  return (
    <div>
      <span className="text-[0.95rem]">{value}<span className="text-stone">/10</span></span>
      <div className="mt-1.5 h-px w-full bg-ink/20" aria-hidden>
        <div className="h-[3px] -translate-y-px bg-gold" style={{ width: `${value * 10}%` }} />
      </div>
    </div>
  );
}

const text = (v: string) => (v ? <span className="text-[0.95rem]">{v}</span> : dash);

export function CompareView({ perfumes, collections }: { perfumes: Perfume[]; collections: Collection[] }) {
  const { ids, mounted, add, remove, clear, isFull } = useCompare();
  const chosen = ids.map((id) => perfumes.find((p) => p.id === id)).filter((p): p is Perfume => !!p);
  const available = perfumes.filter((p) => !ids.includes(p.id));
  const collName = (slug: string) => collections.find((c) => c.slug === slug)?.name ?? "";

  if (!mounted) return <div className="mx-auto min-h-[40vh] max-w-[1500px] px-5 md:px-10" aria-busy="true" />;

  type Row = { label: string; cell: (p: Perfume) => React.ReactNode };
  const rows: Row[] = [
    { label: "Koleksiyon", cell: (p) => text(collName(p.collectionSlug)) },
    { label: "Cinsiyet", cell: (p) => text(p.gender ?? "") },
    { label: "Koku ailesi", cell: (p) => text(p.family.join(", ")) },
    { label: "Üst notalar", cell: (p) => text(p.topNotes.join(", ")) },
    { label: "Kalp notaları", cell: (p) => text(p.heartNotes.join(", ")) },
    { label: "Dip notalar", cell: (p) => text(p.baseNotes.join(", ")) },
    ...(chosen.some((p) => p.accords.length > 0)
      ? [{ label: "Akorlar", cell: (p: Perfume) => text(p.accords.join(", ")) }]
      : []),
    { label: "Yoğunluk", cell: (p) => <Score value={p.ratings.intensity} /> },
    { label: "Tatlılık", cell: (p) => <Score value={p.ratings.sweetness} /> },
    { label: "Ferahlık", cell: (p) => <Score value={p.ratings.freshness} /> },
    { label: "Odunsuluk", cell: (p) => <Score value={p.ratings.woodiness} /> },
    { label: "Kalıcılık", cell: (p) => <Score value={p.ratings.longevity} /> },
    { label: "Mevsim", cell: (p) => text(p.seasons.join(", ")) },
    { label: "Gündüz / gece", cell: (p) => text(p.occasion.join(" ve ")) },
  ];

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      {chosen.length === 0 ? (
        <div className="border-t border-ink/15 py-20">
          <p className="display text-4xl md:text-5xl">Karşılaştıracak parfüm seçilmedi.</p>
          <p className="mt-5 max-w-md font-light text-ink/75">
            Parfüm kartlarındaki terazi simgesine dokunarak en fazla üç parfüm ekleyin.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between border-b border-ink/15 pb-5">
            <p aria-live="polite" className="text-[0.9rem] font-light text-stone">
              {chosen.length} / {COMPARE_MAX} parfüm
            </p>
            <button type="button" onClick={clear} className="underline-link text-[0.9rem]">Listeyi temizle</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <caption className="sr-only">Seçilen parfümlerin karşılaştırması</caption>
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 w-28 bg-ivory md:w-44"><span className="sr-only">Özellik</span></th>
                  {chosen.map((p) => (
                    <th key={p.id} scope="col" className="w-[calc((100%-11rem)/3)] min-w-[11rem] px-3 pb-6 pt-8 align-top font-normal md:px-5">
                      <div className="relative aspect-[3/4] w-full max-w-[16rem] bg-night">
                        {p.mainImage ? (
                          <Image src={p.mainImage} alt={`${p.name} şişesi`} fill sizes="(min-width:768px) 20vw, 45vw" className="object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center border border-gold/30 px-2 text-center text-ivory">
                            <span className="display text-2xl">{p.name}</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => remove(p.id)}
                          aria-label={`${p.name} karşılaştırmadan çıkar`}
                          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center bg-ink/75 text-ivory hover:bg-ink"
                        >
                          <X size={18} strokeWidth={1.25} aria-hidden />
                        </button>
                      </div>
                      <Link href={`/parfumler/${p.slug}`} className="display mt-4 block text-3xl hover:text-gold">{p.name}</Link>
                    </th>
                  ))}
                  {Array.from({ length: COMPARE_MAX - chosen.length }).map((_, i) => (
                    <th key={`empty-${i}`} scope="col" className="hidden min-w-[11rem] px-5 pb-6 pt-8 align-top font-normal md:table-cell">
                      <div className="flex aspect-[3/4] w-full max-w-[16rem] items-center justify-center border border-dashed border-ink/25 px-4 text-center text-[0.9rem] font-light text-stone">
                        Boş yer
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-ink/15">
                    <th scope="row" className="sticky left-0 z-10 bg-ivory py-5 pr-3 align-top text-[0.88rem] font-light text-stone">{r.label}</th>
                    {chosen.map((p) => (
                      <td key={p.id} className="px-3 py-5 align-top md:px-5">{r.cell(p)}</td>
                    ))}
                    {Array.from({ length: COMPARE_MAX - chosen.length }).map((_, i) => (
                      <td key={`e-${i}`} className="hidden md:table-cell" />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {available.length > 0 && (
        <div className="mt-16 border-t border-ink/15 pt-8">
          <h2 className="display text-3xl">Parfüm ekle</h2>
          <p role="status" className="mt-2 text-[0.9rem] font-light text-stone">
            {isFull ? "Liste dolu. Yeni parfüm eklemek için birini çıkarın." : "Eklemek istediğiniz parfümü seçin."}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {available.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={isFull}
                  onClick={() => add(p.id)}
                  className="border border-ink/25 px-4 py-2 text-[0.92rem] font-light transition-colors hover:border-gold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
