import Link from "next/link";

export function Logo({ className = "", logoUrl = "" }: { className?: string; logoUrl?: string }) {
  return (
    <Link
      href="/"
      aria-label="ALCHEMIX ana sayfa"
      className={`font-serif text-[1.35rem] font-medium tracking-wordmark ${className}`}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="ALCHEMIX" className="h-7 w-auto md:h-8" />
      ) : (
        "ALCHEMIX"
      )}
    </Link>
  );
}
