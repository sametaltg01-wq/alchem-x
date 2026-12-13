"use client";

import { Heart, Scale } from "lucide-react";
import { track } from "@/lib/analytics";
import { useCompare, useFavorites } from "@/lib/useIdList";
import type { Perfume } from "@/lib/types";

/** Kart üstünde ikon, detay sayfasında metinli düğmeler. */
export function PerfumeActions({ perfume, variant = "icon" }: { perfume: Perfume; variant?: "icon" | "text" }) {
  const fav = useFavorites();
  const cmp = useCompare();
  const isFav = fav.mounted && fav.has(perfume.id);
  const isCmp = cmp.mounted && cmp.has(perfume.id);
  const blocked = cmp.mounted && cmp.isFull && !isCmp;

  const toggleFav = () => { if (fav.toggle(perfume.id) && !fav.has(perfume.id)) track("favorite_add", { slug: perfume.slug }); };
  const toggleCmp = () => { if (cmp.toggle(perfume.id) && !cmp.has(perfume.id)) track("compare_add", { slug: perfume.slug }); };

  const favLabel = isFav ? `${perfume.name} favorilerden çıkar` : `${perfume.name} favorilere ekle`;
  const cmpLabel = isCmp
    ? `${perfume.name} karşılaştırmadan çıkar`
    : blocked
    ? "Karşılaştırma listesi dolu, en fazla üç parfüm"
    : `${perfume.name} karşılaştırmaya ekle`;

  if (variant === "text") {
    return (
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          aria-pressed={isFav}
          onClick={toggleFav}
          className={`flex items-center gap-2 border px-5 py-3 text-[0.92rem] transition-colors ${
            isFav ? "border-ink bg-ink text-ivory" : "border-ink/30 hover:border-gold"
          }`}
        >
          <Heart size={17} strokeWidth={1.25} fill={isFav ? "currentColor" : "none"} aria-hidden />
          {isFav ? "Favorilerde" : "Favorilere ekle"}
        </button>
        <button
          type="button"
          aria-pressed={isCmp}
          disabled={blocked}
          onClick={toggleCmp}
          className={`flex items-center gap-2 border px-5 py-3 text-[0.92rem] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isCmp ? "border-ink bg-ink text-ivory" : "border-ink/30 hover:border-gold"
          }`}
        >
          <Scale size={17} strokeWidth={1.25} aria-hidden />
          {isCmp ? "Karşılaştırmada" : "Karşılaştırmaya ekle"}
        </button>
        {blocked && (
          <p role="status" className="w-full text-[0.88rem] font-light text-stone">
            Karşılaştırma listesi dolu. En fazla üç parfüm karşılaştırılabilir.
          </p>
        )}
      </div>
    );
  }

  const base =
    "flex h-10 w-10 items-center justify-center bg-ink/75 text-ivory backdrop-blur-sm transition-colors hover:bg-ink focus-visible:bg-ink disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <>
      <button type="button" aria-pressed={isFav} aria-label={favLabel} title={favLabel} onClick={toggleFav} className={`${base} ${isFav ? "text-gold" : ""}`}>
        <Heart size={18} strokeWidth={1.25} fill={isFav ? "currentColor" : "none"} aria-hidden />
      </button>
      <button type="button" aria-pressed={isCmp} aria-label={cmpLabel} title={cmpLabel} disabled={blocked} onClick={toggleCmp} className={`${base} ${isCmp ? "text-gold" : ""}`}>
        <Scale size={18} strokeWidth={1.25} aria-hidden />
      </button>
    </>
  );
}
