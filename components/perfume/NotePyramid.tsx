import type { Perfume } from "@/lib/types";

const layers = [
  { key: "topNotes", title: "Üst notalar", hint: "İlk hissedilen kokular", width: "md:w-[46%]" },
  { key: "heartNotes", title: "Kalp notaları", hint: "Parfümün ana karakteri", width: "md:w-[72%]" },
  { key: "baseNotes", title: "Dip notalar", hint: "Derinlik ve temel koku karakteri", width: "md:w-full" },
] as const;

/** Notası girilmiş katmanlar gösterilir; hiç nota yoksa bölüm hiç çizilmez. */
export function NotePyramid({ perfume }: { perfume: Perfume }) {
  if (!perfume.hasPyramid) return null;
  const filled = layers.filter((l) => perfume[l.key].length > 0);
  if (filled.length === 0) return null;

  return (
    <section aria-labelledby="piramit" className="bg-ink py-24 text-ivory md:py-36">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <h2 id="piramit" className="display text-[clamp(2.4rem,6vw,5.5rem)]">Koku piramidi</h2>
        <div className="mt-16 flex flex-col items-stretch md:items-center">
          {layers.map((l, i) => {
            const notes = perfume[l.key];
            return (
              <div
                key={l.key}
                className={`w-full border-t border-gold/60 py-8 md:text-center ${l.width} ${i === layers.length - 1 ? "border-b" : ""}`}
              >
                <p className="display text-3xl md:text-4xl">{l.title}</p>
                <p className="mt-1 text-[0.88rem] font-light text-stone">{l.hint}</p>
                {notes.length > 0 ? (
                  <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 md:justify-center">
                    {notes.map((n) => (
                      <li key={n} className="serif-body text-[1.3rem] italic text-ivory/90">{n}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 text-[0.9rem] font-light text-stone">Bu katman henüz eklenmedi.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
