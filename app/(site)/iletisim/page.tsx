import type { Metadata } from "next";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { formatPhone } from "@/lib/format";
import { getSettings } from "@/lib/queries";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description: "ALCHEMIX iletişim bilgileri.",
};

export default async function ContactPage() {
  const { contact } = await getSettings();
  const phone = contact.phone ? formatPhone(contact.phone) : null;

  const rows: { icon: React.ReactNode; label: string; value: React.ReactNode }[] = [];
  if (contact.address) rows.push({ icon: <MapPin size={20} strokeWidth={1.25} aria-hidden />, label: "Adres", value: contact.address });
  if (phone) rows.push({ icon: <Phone size={20} strokeWidth={1.25} aria-hidden />, label: "Telefon", value: <a href={phone.href} className="underline-link">{phone.display}</a> });
  if (contact.email) rows.push({ icon: <Mail size={20} strokeWidth={1.25} aria-hidden />, label: "E-posta", value: <a href={`mailto:${contact.email}`} className="underline-link">{contact.email}</a> });
  rows.push({ icon: <Instagram size={20} strokeWidth={1.25} aria-hidden />, label: "Instagram", value: <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="underline-link">{site.instagramHandle}</a> });

  return (
    <>
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-48">
        <div className="h-px w-24 bg-gold" />
        <h1 className="display mt-8 text-[clamp(3.2rem,9vw,8.5rem)]">İletişim</h1>
      </section>
      <section className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
        <dl className="border-t border-ink/15 md:max-w-3xl">
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-[2rem_1fr] items-baseline gap-x-5 gap-y-1 border-b border-ink/15 py-7 sm:grid-cols-[2rem_9rem_1fr]">
              <dt className="contents">
                <span className="self-center text-gold">{r.icon}</span>
                <span className="text-[0.92rem] font-light text-stone">{r.label}</span>
              </dt>
              <dd className="col-start-2 font-serif text-2xl sm:col-start-3">{r.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
