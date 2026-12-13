"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PerfumeCard } from "@/components/site/PerfumeCard";
import {
  activeFilterCount, emptyFilters, familyOptions, filterPerfumes, genderOptions,
  levelGroups, seasonOptions, type Filters, type Level, type LevelKey,
} from "@/lib/filters";
import type { Collection, Perfume } from "@/lib/types";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`border px-3.5 py-1.5 text-[0.88rem] font-light transition-colors ${
        active ? "border-ink bg-ink text-ivory" : "border-ink/25 text-ink hover:border-gold hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-ink/15 py-6">
      <legend className="display -mb-1 pr-3 text-2xl">{title}</legend>
      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const toggle = <T,>(arr: T[], v: T): T[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function PerfumeGallery({ perfumes, collections }: { perfumes: Perfume[]; collections: Collection[] }) {
  const [f, setF] = useState<Filters>(emptyFilters);
  const [open, setOpen] = useState(false);

  const results = useMemo(() => filterPerfumes(perfumes, f, collections), [perfumes, f, collections]);
  const count = activeFilterCount(f);
  const dirty = count > 0 || f.q !== "";
  const clear = () => setF(emptyFilters);
  const collName = (slug: string) => collections.find((c) => c.slug === slug)?.name;

  const panel = (
    <div>
      {collections.length > 0 && (
        <Group title="Koleksiyon">
          {collections.map((c) => (
            <Chip key={c.slug} active={f.collections.includes(c.slug)} onClick={() => setF({ ...f, collections: toggle(f.collections, c.slug) })}>
              {c.name}
            </Chip>
          ))}
        </Group>
      )}
      <Group title="Cinsiyet">
        {genderOptions.map((g) => (
          <Chip key={g} active={f.genders.includes(g)} onClick={() => setF({ ...f, genders: toggle(f.genders, g) })}>{g}</Chip>
        ))}
      </Group>
      <Group title="Mevsim">
        {seasonOptions.map((s) => (
          <Chip key={s} active={f.seasons.includes(s)} onClick={() => setF({ ...f, seasons: toggle(f.seasons, s) })}>{s}</Chip>
        ))}
      </Group>
      <Group title="Koku ailesi">
        {familyOptions.map((x) => (
          <Chip key={x} active={f.families.includes(x)} onClick={() => setF({ ...f, families: toggle(f.families, x) })}>{x}</Chip>
        ))}
      </Group>
      {(Object.keys(levelGroups) as LevelKey[]).map((key) => (
        <Group key={key} title={levelGroups[key].label}>
          {(Object.keys(levelGroups[key].options) as Level[]).map((lv) => (
            <Chip key={lv} active={f[key].includes(lv)} onClick={() => setF({ ...f, [key]: toggle(f[key], lv) })}>
              {levelGroups[key].options[lv]}
            </Chip>
          ))}
        </Group>
      ))}
      <Group title="Özel seri">
        <Chip active={f.limitedOnly} onClick={() => setF({ ...f, limitedOnly: !f.limitedOnly })}>Limited Edition</Chip>
      </Group>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <div className="flex flex-col gap-4 border-b border-ink/15 pb-6 md:flex-row md:items-center md:justify-between">
        <label className="relative block md:w-[26rem]">
          <span className="sr-only">Parfüm ara</span>
          <Search size={18} strokeWidth={1.25} aria-hidden className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-stone" />
          <input
            type="search"
            value={f.q}
            onChange={(e) => setF({ ...f, q: e.target.value })}
            placeholder="Parfüm, nota veya koku ailesi ara"
            className="w-full border-0 border-b border-ink/30 bg-transparent py-2.5 pl-8 pr-2 text-[0.98rem] font-light placeholder:text-stone focus:border-gold focus:outline-none"
          />
        </label>
        <div className="flex items-center justify-between gap-6 md:justify-end">
          <p aria-live="polite" className="text-[0.9rem] font-light text-stone">{results.length} parfüm</p>
          {dirty && (
            <button type="button" onClick={clear} className="underline-link text-[0.9rem]">Filtreleri temizle</button>
          )}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 border border-ink/30 px-4 py-2 text-[0.9rem] md:hidden"
          >
            <SlidersHorizontal size={16} strokeWidth={1.25} aria-hidden />
            Filtreler{count > 0 ? ` (${count})` : ""}
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-12 md:grid-cols-12">
        <aside aria-label="Filtreler" className="hidden md:col-span-3 md:block">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-4">{panel}</div>
        </aside>

        <div className="md:col-span-9">
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-3 md:gap-x-8">
              {results.map((p) => (
                <PerfumeCard
                  key={p.id}
                  perfume={p}
                  ratio="aspect-[3/4]"
                  sizes="(min-width:1024px) 28vw, 48vw"
                  collectionName={collName(p.collectionSlug)}
                />
              ))}
            </div>
          ) : (
            <div className="border-t border-ink/15 py-24">
              <p className="display text-4xl md:text-5xl">
                {perfumes.length === 0 ? "Arşiv henüz boş." : "Eşleşen parfüm bulunamadı."}
              </p>
              <p className="mt-5 max-w-md font-light text-ink/75">
                {perfumes.length === 0
                  ? "Yayına alınan parfümler burada listelenir."
                  : "Aramayı kısaltmayı ya da seçili filtrelerden bazılarını kaldırmayı deneyin."}
              </p>
              {dirty && (
                <button type="button" onClick={clear} className="underline-link mt-8 text-[0.95rem]">
                  Filtreleri temizle
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Filtreler" className="fixed inset-0 z-50 flex flex-col bg-ivory md:hidden">
          <div className="flex items-center justify-between border-b border-ink/15 px-5 py-4">
            <p className="display text-3xl">Filtreler</p>
            <button type="button" aria-label="Filtreleri kapat" onClick={() => setOpen(false)} className="p-2">
              <X size={24} strokeWidth={1.25} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-6">{panel}</div>
          <div className="flex items-center gap-4 border-t border-ink/15 px-5 py-4" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
            <button type="button" onClick={clear} className="underline-link text-[0.95rem]">Temizle</button>
            <button type="button" onClick={() => setOpen(false)} className="ml-auto bg-ink px-6 py-3 text-[0.95rem] text-ivory">
              {results.length} parfümü göster
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
