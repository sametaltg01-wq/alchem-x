import Link from "next/link";

export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1500px] flex-col justify-end px-5 pb-24 pt-40 md:px-10">
      <div className="h-px w-24 bg-gold" />
      <h1 className="display mt-8 text-[clamp(3rem,9vw,8rem)]">{title}</h1>
      <p className="mt-6 max-w-xl text-lg font-light text-ink/75">{text}</p>
      <Link href="/" className="underline-link mt-10 w-fit text-[0.95rem]">Ana sayfaya dön</Link>
    </section>
  );
}
