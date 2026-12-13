export interface AnalyticsSummary {
  period: "daily" | "weekly" | "monthly";
  series: { bucket: string; page_view: number; perfume_view: number; collection_view: number; article_view: number; favorite_add: number; compare_add: number }[];
  topPages: { label: string; n: number }[];
  topPerfumes: { slug: string; label: string; n: number }[];
  topCollections: { slug: string; label: string; n: number }[];
  topArticles: { slug: string; label: string; n: number }[];
  totals: { page_view: number; perfume_view: number; collection_view: number; article_view: number; favorite_add: number; compare_add: number; page_view_all_time: number };
}

const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

export function bucketLabel(bucket: string, period: AnalyticsSummary["period"]): string {
  const [y, m, d] = bucket.split("-").map(Number);
  if (period === "monthly") return `${MONTHS[m - 1]} ${String(y).slice(2)}`;
  return `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
}
export const periodNames = { daily: "Günlük (son 30 gün)", weekly: "Haftalık (son 12 hafta)", monthly: "Aylık (son 12 ay)" } as const;
