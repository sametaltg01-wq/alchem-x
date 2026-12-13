import Image from "next/image";
import Link from "next/link";
import { PerfumeActions } from "@/components/perfume/PerfumeActions";
import type { Perfume } from "@/lib/types";

export function PerfumeCard({
  perfume,
  sizes = "(min-width:768px) 40vw, 90vw",
  ratio = "aspect-[4/5]",
  collectionName,
}: {
  perfume: Perfume;
  sizes?: string;
  ratio?: string;
  collectionName?: string;
}) {
  return (
    <div className="relative">
      <Link href={`/parfumler/${perfume.slug}`} className="img-zoom group block">
        <div className={`relative w-full overflow-hidden bg-night ${ratio}`}>
          {perfume.mainImage ? (
            <Image
              src={perfume.mainImage}
              alt={`${perfume.name} Eau de Parfum şişesi`}
              fill
              sizes={sizes}
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 border border-gold/30 text-ivory">
              <span className="display text-3xl">{perfume.name}</span>
              <span className="text-xs font-light text-stone">Fotoğraf yakında</span>
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className="display text-[1.75rem] md:text-4xl">{perfume.name}</h3>
          {perfume.family.length > 0 && (
            <span className="text-[0.85rem] text-stone md:text-right">{perfume.family.join(", ")}</span>
          )}
        </div>
        {collectionName && <p className="mt-1 text-[0.85rem] text-stone">{collectionName}</p>}
        {perfume.tagline && <p className="mt-2 max-w-md text-[0.95rem] font-light text-ink/80">{perfume.tagline}</p>}
      </Link>
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
        <PerfumeActions perfume={perfume} />
      </div>
    </div>
  );
}
