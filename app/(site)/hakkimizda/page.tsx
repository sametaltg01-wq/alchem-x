import type { Metadata } from "next";
import Image from "next/image";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "ALCHEMIX marka hikâyesi ve tasarım anlayışı.",
};

export default async function AboutPage() {
  const s = await getSettings();
  const blocks = [
    { title: "Marka hikâyesi", text: s.about },
    { title: "Tasarım anlayışı", text: s.designPhilosophy },
  ].filter((b) => b.text.trim());

  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">Hakkımızda</h1>
      </section>
      <section className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        <div className="grid gap-12 border-t border-ink/15 pt-12 md:grid-cols-12">
          <div className="relative aspect-[4/5] w-full md:col-span-4">
            <Image src="/images/atolye-parfumor.webp" alt="Bir parfümör masasında kokulu kâğıt şeritleri koklarken" fill sizes="(min-width:768px) 30vw, 95vw" className="object-cover" priority />
          </div>
          <div className="md:col-span-7 md:col-start-6">
            {blocks.length === 0 ? (
              <>
                <p className="display text-4xl md:text-5xl">Marka hikâyesi yakında burada.</p>
                <p className="mt-5 max-w-md font-light text-ink/75">ALCHEMIX&apos;in hikâyesi ve tasarım anlayışı bu sayfada yayınlanacak.</p>
              </>
            ) : (
              blocks.map((b) => (
                <div key={b.title} className="mb-14">
                  <h2 className="display text-4xl md:text-5xl">{b.title}</h2>
                  <p className="serif-body mt-6 max-w-2xl whitespace-pre-line text-[1.3rem] text-ink/90">{b.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
