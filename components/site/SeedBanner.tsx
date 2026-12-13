import { resolveDataSource } from "@/lib/supabase/env";

/** Supabase bağlı değilse bunu gizlemeyiz: ziyaretçi örnek veri gördüğünü bilir. */
export function SeedBanner() {
  if (resolveDataSource() !== "seed") return null;
  return (
    <div role="status" className="fixed bottom-3 left-3 z-[60] max-w-[18rem] border border-gold bg-ink px-4 py-3 text-[0.8rem] font-light text-ivory">
      Önizleme verisi: Supabase bağlı değil, yerel örnek veri gösteriliyor.
    </div>
  );
}
