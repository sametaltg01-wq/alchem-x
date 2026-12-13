/**
 * lib/data/* içindeki başlangıç verisinden supabase/seed.sql üretir.
 * Çalıştırma: npx tsx scripts/generate-seed.ts
 */
import { writeFileSync } from "node:fs";
import { collections, perfumes } from "../lib/data/seed";
import { guideArticles } from "../lib/data/guide";
import { articleCategories } from "../lib/data/journal";
import { settings } from "../lib/data/settings";

const q = (s: string | null | undefined) => (s == null ? "null" : `'${s.replace(/'/g, "''")}'`);
const arr = (a: string[]) => (a.length ? `array[${a.map(q).join(", ")}]::text[]` : "'{}'::text[]");
const num = (n: number | null) => (n == null ? "null" : String(n));
const json = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;

const out: string[] = [
  "-- ALCHEMIX başlangıç verisi. scripts/generate-seed.ts ile üretilir; tekrar çalıştırılabilir (çakışmaları atlar).",
  "begin;",
  "",
];

collections.forEach((c, i) => {
  out.push(
    `insert into public.collections (slug, name, description, cover_image, sort_order) values (${q(c.slug)}, ${q(c.name)}, ${q(c.description)}, ${q(c.coverImage)}, ${i}) on conflict (slug) do nothing;`
  );
});
out.push("");

articleCategories.forEach((c, i) => {
  out.push(`insert into public.article_categories (slug, name, sort_order) values (${q(c.slug)}, ${q(c.name)}, ${i}) on conflict (slug) do nothing;`);
});
out.push("");

const noteNames = new Set<string>();
for (const p of perfumes) [...p.topNotes, ...p.heartNotes, ...p.baseNotes].forEach((n) => noteNames.add(n));
noteNames.forEach((n) => out.push(`insert into public.notes (name) values (${q(n)}) on conflict ((lower(name))) do nothing;`));
if (noteNames.size) out.push("");

for (const p of perfumes) {
  const r = p.ratings;
  out.push(
    `insert into public.perfumes (name, slug, collection_id, tagline, description, story, inspiration, nose_note, gender, volume, fragrance_family, has_pyramid, sweetness, freshness, woodiness, intensity, longevity, projection, extra_ratings, season, occasion, main_image, gallery_images, is_limited, is_featured, status, created_at, sort_order)
select ${q(p.name)}, ${q(p.slug)}, c.id, ${q(p.tagline)}, ${q(p.description)}, ${q(p.story)}, ${q(p.inspiration)}, ${q(p.noseNote)}, ${q(p.gender)}, ${q(p.volume)}, ${arr(p.family)}, ${p.hasPyramid}, ${num(r.sweetness)}, ${num(r.freshness)}, ${num(r.woodiness)}, ${num(r.intensity)}, ${num(r.longevity)}, ${num(r.projection)}, ${json(p.extraRatings)}, ${arr(p.seasons)}, ${arr(p.occasion)}, ${q(p.mainImage)}, ${arr(p.galleryImages)}, ${p.isLimited}, ${p.isFeatured}, ${q(p.status)}, ${q(p.createdAt)}::timestamptz, ${perfumes.indexOf(p) + 1}
from public.collections c where c.slug = ${q(p.collectionSlug)}
on conflict (slug) do nothing;`
  );
  const layers: [string, string[]][] = [["top", p.topNotes], ["heart", p.heartNotes], ["base", p.baseNotes]];
  for (const [layer, names] of layers) {
    names.forEach((n, i) =>
      out.push(
        `insert into public.perfume_notes (perfume_id, note_id, layer, position) select p.id, n.id, '${layer}', ${i} from public.perfumes p, public.notes n where p.slug = ${q(p.slug)} and lower(n.name) = lower(${q(n)}) on conflict do nothing;`
      )
    );
  }
  p.accords.forEach((a, i) =>
    out.push(`insert into public.perfume_accords (perfume_id, name, position) select id, ${q(a)}, ${i} from public.perfumes where slug = ${q(p.slug)};`)
  );
}
out.push("");

guideArticles.forEach((g, i) => {
  out.push(
    `insert into public.guide_articles (slug, title, summary, image, sections, status, sort_order) values (${q(g.slug)}, ${q(g.title)}, ${q(g.summary)}, ${q(g.image)}, ${json(g.sections)}, ${q(g.status)}, ${i}) on conflict (slug) do nothing;`
  );
});
out.push("");

const settingRows: [string, unknown][] = [
  ["about", settings.about],
  ["design_philosophy", settings.designPhilosophy],
  ["contact", settings.contact],
  ["brand", { logo: settings.brand.logoUrl, motto1: settings.brand.mottoLine1, motto2: settings.brand.mottoLine2 }],
  ["home", { hero_image: settings.heroImage }],
  ["footer", { text: settings.footerText }],
  ["seo", { title: settings.seo.title, description: settings.seo.description, og_image: settings.seo.ogImage }],
];
for (const [k, v] of settingRows) out.push(`insert into public.site_settings (key, value) values (${q(k)}, ${json(v)}) on conflict (key) do nothing;`);

out.push("", "commit;", "");
writeFileSync("supabase/seed.sql", out.join("\n"));
console.log("supabase/seed.sql yazıldı:", out.length, "satır");
