export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

/** 05538536488 → +90 553 853 64 88 (görünüm) ve +905538536488 (tel bağlantısı) */
export function formatPhone(raw: string): { display: string; href: string } {
  const d = raw.replace(/\D/g, "");
  const n = d.startsWith("90") ? d.slice(2) : d.startsWith("0") ? d.slice(1) : d;
  if (n.length !== 10) return { display: raw, href: `tel:${d}` };
  return { display: `0${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6, 8)} ${n.slice(8)}`, href: `tel:+90${n}` };
}
