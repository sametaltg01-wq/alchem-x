"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Scale, X } from "lucide-react";
import { useCompare, useFavorites } from "@/lib/useIdList";
import { Logo } from "./Logo";

const nav = [
  { href: "/parfumler", label: "Parfümler" },
  { href: "/koleksiyonlar", label: "Koleksiyonlar" },
  { href: "/koku-rehberi", label: "Koku Rehberi" },
  { href: "/journal", label: "Journal" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
];

export function Header({ logoUrl = "" }: { logoUrl?: string }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const fav = useFavorites();
  const cmp = useCompare();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  const solid = !isHome || scrolled || open;

  const utilLink = (href: string, label: string, count: number, icon: React.ReactNode) => (
    <Link
      href={href}
      aria-label={count > 0 ? `${label}, ${count} parfüm` : label}
      title={label}
      className="relative flex h-10 w-10 items-center justify-center hover:text-gold"
    >
      {icon}
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-gold px-1 text-[0.65rem] font-medium leading-none text-ink">
          {count}
        </span>
      )}
    </Link>
  );
  const utils = (
    <div className="flex items-center">
      {utilLink("/favoriler", "Favoriler", fav.mounted ? fav.ids.length : 0, <Heart size={20} strokeWidth={1.25} aria-hidden />)}
      {utilLink("/karsilastir", "Karşılaştırma", cmp.mounted ? cmp.ids.length : 0, <Scale size={20} strokeWidth={1.25} aria-hidden />)}
    </div>
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 text-ivory transition-colors duration-500 ${
          solid ? "bg-ink/95 backdrop-blur-sm" : "bg-transparent"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-5 md:h-20 md:px-10">
          <Logo logoUrl={logoUrl} />
          <nav aria-label="Ana menü" className="hidden items-center gap-6 lg:gap-9 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                className="underline-link text-[0.9rem] font-light tracking-wide text-ivory/90 hover:text-gold aria-[current=page]:text-gold"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            {utils}
            <button
            type="button"
            className="-mr-2 p-2 md:hidden"
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={open}
            aria-controls="mobil-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} strokeWidth={1.25} /> : <Menu size={24} strokeWidth={1.25} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobil-menu"
          className="fixed inset-0 z-30 flex flex-col justify-center bg-ink px-8 text-ivory md:hidden"
        >
          <nav aria-label="Mobil menü" className="flex flex-col gap-6">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="display text-5xl hover:text-gold">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
