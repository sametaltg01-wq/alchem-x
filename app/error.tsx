"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-start justify-center bg-ink px-5 text-ivory md:px-10">
      <div className="h-px w-24 bg-gold" />
      <h1 className="display mt-8 text-[clamp(2.6rem,8vw,7rem)]">İçerik yüklenemedi</h1>
      <p className="mt-6 max-w-md font-light text-ivory/75">
        Veriler şu anda alınamıyor. Lütfen biraz sonra tekrar deneyin.
      </p>
      {error.digest && <p className="mt-3 text-[0.8rem] text-stone">Hata kodu: {error.digest}</p>}
      <button type="button" onClick={reset} className="underline-link mt-10 text-gold">Tekrar dene</button>
    </main>
  );
}
