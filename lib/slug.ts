const map: Record<string, string> = { ğ: "g", ü: "u", ş: "s", ı: "i", ö: "o", ç: "c", â: "a", î: "i", û: "u" };

export function slugify(input: string): string {
  return input
    .toLocaleLowerCase("tr")
    .replace(/[ğüşıöçâîû]/g, (c) => map[c] ?? c)
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
