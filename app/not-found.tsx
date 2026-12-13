import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-start justify-center bg-ink px-5 text-ivory md:px-10">
      <div className="h-px w-24 bg-gold" />
      <h1 className="display mt-8 text-[clamp(3rem,9vw,8rem)]">Sayfa bulunamadı</h1>
      <p className="mt-6 max-w-md font-light text-ivory/75">Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.</p>
      <Link href="/" className="underline-link mt-10 text-gold">Ana sayfaya dön</Link>
    </main>
  );
}
