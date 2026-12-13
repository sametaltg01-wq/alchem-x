import type { SiteSettings } from "@/lib/types";

/** GEÇİCİ: Aşama 6'da site_settings tablosuna taşınır, panelden düzenlenir. Boş alanlar sitede gösterilmez. */
export const settings: SiteSettings = {
  about: "",
  designPhilosophy: "",
  contact: {
    address: "Seyhan/Adana",
    phone: "05538536488",
    email: "",
  },
  brand: { logoUrl: "", mottoLine1: "", mottoLine2: "" },
  heroImage: "",
  footerText: "",
  seo: { title: "", description: "", ogImage: "" },
};
