import Link from "next/link";
import { Instagram } from "lucide-react";
import { site } from "@/lib/site";
import { formatPhone } from "@/lib/format";
import { getSettings } from "@/lib/queries";

export async function Footer() {
  const { contact, footerText } = await getSettings();
  const phone = contact.phone ? formatPhone(contact.phone) : null;
  return (
    <footer className="bg-ink text-ivory">
      <div className="mx-auto max-w-[1500px] px-5 pb-10 pt-20 md:px-10 md:pt-28">
        <p className="display text-[clamp(2.6rem,9vw,8.5rem)] text-ivory/95">ALCHEMIX</p>
        <div className="mt-3 h-px w-full bg-gold/60" />
        <div className="mt-10 grid gap-12 md:grid-cols-12">
          <p className="max-w-sm text-[0.95rem] font-light text-ivory/70 md:col-span-5">
            {footerText || site.motto.join(" ")}
          </p>
          <nav aria-label="Alt menü" className="grid grid-cols-2 gap-x-10 gap-y-3 text-[0.95rem] font-light md:col-span-4 md:col-start-7">
            <Link className="hover:text-gold" href="/parfumler">Parfümler</Link>
            <Link className="hover:text-gold" href="/koleksiyonlar">Koleksiyonlar</Link>
            <Link className="hover:text-gold" href="/journal">Journal</Link>
            <Link className="hover:text-gold" href="/koku-rehberi">Koku Rehberi</Link>
            <Link className="hover:text-gold" href="/hakkimizda">Hakkımızda</Link>
            <Link className="hover:text-gold" href="/iletisim">İletişim</Link>
          </nav>
          <div className="flex flex-col gap-3 md:col-span-2 md:col-start-11">
            {contact.address && <p className="text-[0.95rem] font-light text-ivory/80">{contact.address}</p>}
            {phone && <a href={phone.href} className="text-[0.95rem] font-light hover:text-gold">{phone.display}</a>}
            {contact.email && <a href={`mailto:${contact.email}`} className="text-[0.95rem] font-light hover:text-gold">{contact.email}</a>}
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[0.95rem] font-light hover:text-gold"
            >
              <Instagram size={18} strokeWidth={1.25} aria-hidden />
              {site.instagramHandle}
            </a>
          </div>
        </div>
        <p className="mt-16 text-[0.8rem] font-light text-stone">
          © {new Date().getFullYear()} ALCHEMIX. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  );
}
