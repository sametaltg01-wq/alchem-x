import type { Perfume } from "@/lib/types";
import type { PerfumeInput } from "./types";

export function perfumeToInput(p: Perfume, collectionId: string): PerfumeInput {
  return {
    id: p.id, name: p.name, slug: p.slug, collectionId,
    tagline: p.tagline, description: p.description, story: p.story, inspiration: p.inspiration, noseNote: p.noseNote,
    gender: p.gender ?? "", volume: p.volume ?? "", family: p.family, hasPyramid: p.hasPyramid,
    notes: { top: p.topNotes, heart: p.heartNotes, base: p.baseNotes }, accords: p.accords,
    ratings: {
      sweetness: p.ratings.sweetness?.toString() ?? "", freshness: p.ratings.freshness?.toString() ?? "",
      woodiness: p.ratings.woodiness?.toString() ?? "", intensity: p.ratings.intensity?.toString() ?? "",
      longevity: p.ratings.longevity?.toString() ?? "", projection: p.ratings.projection?.toString() ?? "",
    },
    extraRatings: p.extraRatings.map((r) => ({ label: r.label, value: String(r.value) })),
    seasons: p.seasons, occasion: p.occasion,
    mainImage: p.mainImage ?? "", galleryImages: p.galleryImages,
    isLimited: p.isLimited, isFeatured: p.isFeatured, status: p.status,
  };
}
