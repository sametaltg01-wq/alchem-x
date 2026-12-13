"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, FileText, Image as ImageIcon, LayoutDashboard, Library, Settings, Sparkles } from "lucide-react";

const items = [
  { href: "/admin", label: "Genel bakış", icon: LayoutDashboard, exact: true },
  { href: "/admin/parfumler", label: "Parfümler", icon: Sparkles },
  { href: "/admin/koleksiyonlar", label: "Koleksiyonlar", icon: Library },
  { href: "/admin/yazilar", label: "Journal yazıları", icon: FileText },
  { href: "/admin/rehber", label: "Koku rehberi", icon: BookOpen },
  { href: "/admin/istatistik", label: "İstatistikler", icon: BarChart3 },
  { href: "/admin/medya", label: "Medya", icon: ImageIcon },
  { href: "/admin/ayarlar", label: "Site ayarları", icon: Settings },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Yönetim menüsü" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const on = exact ? path === href : path.startsWith(href);
        return (
          <Link
            key={href} href={href} aria-current={on ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 px-3 py-2.5 text-[0.92rem] font-light transition-colors ${on ? "bg-white/10 text-gold" : "text-ivory/80 hover:text-gold"}`}
          >
            <Icon size={18} strokeWidth={1.25} aria-hidden /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
