-- Row Level Security: ziyaretçiler yalnızca yayınlanmış içeriği okur,
-- yalnızca admin_profiles'taki kullanıcılar yazabilir (veritabanı seviyesinde).

alter table public.admin_profiles    enable row level security;
alter table public.collections       enable row level security;
alter table public.notes             enable row level security;
alter table public.perfumes          enable row level security;
alter table public.perfume_notes     enable row level security;
alter table public.perfume_accords   enable row level security;
alter table public.article_categories enable row level security;
alter table public.articles          enable row level security;
alter table public.guide_articles    enable row level security;
alter table public.site_settings     enable row level security;
alter table public.analytics_events  enable row level security;

-- admin_profiles: kullanıcı yalnızca kendi satırını okuyabilir. Yazma politikası YOK,
-- yani API üzerinden kimse yönetici ekleyemez.
create policy admin_profiles_select_own on public.admin_profiles
  for select to authenticated using (user_id = auth.uid());

-- Herkese açık okunan referans tablolar
create policy collections_public_read on public.collections for select to anon, authenticated using (true);
create policy notes_public_read on public.notes for select to anon, authenticated using (true);
create policy article_categories_public_read on public.article_categories for select to anon, authenticated using (true);
create policy site_settings_public_read on public.site_settings for select to anon, authenticated using (true);

-- Yalnızca yayınlanmış içerik
create policy perfumes_public_read on public.perfumes
  for select to anon, authenticated using (status = 'published');

create policy perfume_notes_public_read on public.perfume_notes
  for select to anon, authenticated
  using (exists (select 1 from public.perfumes p where p.id = perfume_id and p.status = 'published'));

create policy perfume_accords_public_read on public.perfume_accords
  for select to anon, authenticated
  using (exists (select 1 from public.perfumes p where p.id = perfume_id and p.status = 'published'));

create policy articles_public_read on public.articles
  for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

create policy guide_articles_public_read on public.guide_articles
  for select to anon, authenticated using (status = 'published');

-- Yönetici: her tabloda tam yetki (taslakları da okur)
do $$
declare t text;
begin
  foreach t in array array[
    'collections', 'notes', 'perfumes', 'perfume_notes', 'perfume_accords',
    'article_categories', 'articles', 'guide_articles', 'site_settings'
  ] loop
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t || '_admin_all', t);
  end loop;
end $$;

-- Analitik: doğrudan ekleme/güncelleme/silme yok (Aşama 8'de kontrollü bir fonksiyonla yazılır).
-- Yalnızca yönetici okuyabilir.
create policy analytics_events_admin_read on public.analytics_events
  for select to authenticated using (public.is_admin());
