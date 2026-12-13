import type { Collection, Gender, Perfume, Season } from "@/lib/types";

export const genderOptions: Gender[] = ["Kadın", "Erkek", "Unisex"];
export const seasonOptions: Season[] = ["İlkbahar", "Yaz", "Sonbahar", "Kış"];
export const familyOptions = ["Odunsu", "Oryantal", "Aromatik", "Çiçeksi", "Gourmand", "Fresh", "Narenciye"];

export type Level = "low" | "mid" | "high";
export const levelRange: Record<Level, [number, number]> = { low: [0, 3], mid: [4, 6], high: [7, 10] };

export const levelGroups = {
  sweetness: { label: "Tatlılık", options: { low: "Az tatlı", mid: "Orta", high: "Çok tatlı" } },
  intensity: { label: "Yoğunluk", options: { low: "Hafif", mid: "Orta", high: "Yoğun" } },
  longevity: { label: "Kalıcılık", options: { low: "Kısa", mid: "Orta", high: "Uzun" } },
} as const;
export type LevelKey = keyof typeof levelGroups;

export interface Filters {
  q: string;
  genders: Gender[];
  seasons: Season[];
  families: string[];
  collections: string[];
  sweetness: Level[];
  intensity: Level[];
  longevity: Level[];
  limitedOnly: boolean;
}

export const emptyFilters: Filters = {
  q: "", genders: [], seasons: [], families: [], collections: [],
  sweetness: [], intensity: [], longevity: [], limitedOnly: false,
};

export function activeFilterCount(f: Filters): number {
  return (
    f.genders.length + f.seasons.length + f.families.length + f.collections.length +
    f.sweetness.length + f.intensity.length + f.longevity.length + (f.limitedOnly ? 1 : 0)
  );
}

export function normalize(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");
}

const inLevels = (value: number | null, levels: Level[]) =>
  levels.length === 0 ||
  (value !== null && levels.some((l) => value >= levelRange[l][0] && value <= levelRange[l][1]));

export function filterPerfumes(list: Perfume[], f: Filters, collections: Collection[]): Perfume[] {
  const q = normalize(f.q.trim());
  return list.filter((p) => {
    if (q) {
      const hay = normalize(
        [
          p.name, p.tagline, p.description,
          collections.find((c) => c.slug === p.collectionSlug)?.name ?? "",
          ...p.family, ...p.topNotes, ...p.heartNotes, ...p.baseNotes, ...p.accords,
        ].join(" ")
      );
      if (!hay.includes(q)) return false;
    }
    if (f.genders.length && (!p.gender || !f.genders.includes(p.gender))) return false;
    if (f.seasons.length && !p.seasons.some((s) => f.seasons.includes(s))) return false;
    if (f.families.length && !p.family.some((x) => f.families.includes(x))) return false;
    if (f.collections.length && !f.collections.includes(p.collectionSlug)) return false;
    if (!inLevels(p.ratings.sweetness, f.sweetness)) return false;
    if (!inLevels(p.ratings.intensity, f.intensity)) return false;
    if (!inLevels(p.ratings.longevity, f.longevity)) return false;
    if (f.limitedOnly && !p.isLimited) return false;
    return true;
  });
}
