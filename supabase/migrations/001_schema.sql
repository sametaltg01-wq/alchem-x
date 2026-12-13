-- ALCHEMIX Digital Fragrance Archive: şema
-- Supabase SQL Editor'da sırayla çalıştırın: 001 → 002 → 003 → (seed.sql).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Yardımcılar
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Yönetici yetkisi: yalnızca bu tabloya eklenen kullanıcılar yönetici sayılır.
-- Satırlar API üzerinden eklenemez; README'deki SQL ile elle eklenir.
-- ---------------------------------------------------------------------------
create table public.admin_profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Koleksiyonlar
-- ---------------------------------------------------------------------------
create table public.collections (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (length(btrim(name)) > 0),
  description text not null default '',
  cover_image text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Notalar (ilişkisel) ve parfümler
-- ---------------------------------------------------------------------------
create table public.notes (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(btrim(name)) > 0),
  image_url  text,
  created_at timestamptz not null default now()
);
create unique index notes_name_unique on public.notes (lower(name));

create table public.perfumes (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (length(btrim(name)) > 0),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  collection_id   uuid references public.collections (id) on delete set null,
  tagline         text not null default '',
  description     text not null default '',
  story           text not null default '',
  inspiration     text not null default '',
  nose_note       text not null default '',
  gender          text check (gender in ('Kadın', 'Erkek', 'Unisex')),
  concentration   text not null default 'Eau de Parfum',
  volume          text,
  fragrance_family text[] not null default '{}',
  has_pyramid     boolean not null default true,
  sweetness       smallint check (sweetness  between 0 and 10),
  freshness       smallint check (freshness  between 0 and 10),
  woodiness       smallint check (woodiness  between 0 and 10),
  intensity       smallint check (intensity  between 0 and 10),
  longevity       smallint check (longevity  between 0 and 10),
  projection      smallint check (projection between 0 and 10),
  extra_ratings   jsonb not null default '[]'::jsonb check (jsonb_typeof(extra_ratings) = 'array'),
  season          text[] not null default '{}'
                  check (season <@ array['İlkbahar', 'Yaz', 'Sonbahar', 'Kış']),
  occasion        text[] not null default '{}'
                  check (occasion <@ array['Gündüz', 'Gece']),
  main_image      text,
  gallery_images  text[] not null default '{}',
  is_limited      boolean not null default false,
  is_featured     boolean not null default false,
  status          text not null default 'draft' check (status in ('draft', 'published')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- Zorunlu alanlar eksikse yayınlamaya izin verilmez (veritabanı seviyesinde).
  constraint perfumes_publish_requires_core check (
    status = 'draft' or (collection_id is not null and length(btrim(name)) > 0 and length(btrim(slug)) > 0)
  )
);
create index perfumes_status_idx on public.perfumes (status);
create index perfumes_collection_idx on public.perfumes (collection_id);

create table public.perfume_notes (
  id          uuid primary key default gen_random_uuid(),
  perfume_id  uuid not null references public.perfumes (id) on delete cascade,
  note_id     uuid not null references public.notes (id) on delete restrict,
  layer       text not null check (layer in ('top', 'heart', 'base')),
  position    integer not null default 0,
  unique (perfume_id, note_id, layer)
);
create index perfume_notes_perfume_idx on public.perfume_notes (perfume_id);

-- Nota piramidi olmayan parfümler (ör. Gin and Tonic) için akorlar
create table public.perfume_accords (
  id         uuid primary key default gen_random_uuid(),
  perfume_id uuid not null references public.perfumes (id) on delete cascade,
  name       text not null check (length(btrim(name)) > 0),
  position   integer not null default 0
);
create index perfume_accords_perfume_idx on public.perfume_accords (perfume_id);

-- ---------------------------------------------------------------------------
-- Journal
-- ---------------------------------------------------------------------------
create table public.article_categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name       text not null,
  sort_order integer not null default 0
);

create table public.articles (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null check (length(btrim(title)) > 0),
  cover_image     text,
  category_id     uuid references public.article_categories (id) on delete set null,
  summary         text not null default '',
  content         text not null default '',
  seo_title       text not null default '',
  seo_description text not null default '',
  status          text not null default 'draft' check (status in ('draft', 'published')),
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint articles_publish_requires_core check (
    status = 'draft' or (category_id is not null and length(btrim(content)) > 0 and published_at is not null)
  )
);
create index articles_status_idx on public.articles (status, published_at desc);

-- ---------------------------------------------------------------------------
-- Koku rehberi
-- ---------------------------------------------------------------------------
create table public.guide_articles (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title      text not null check (length(btrim(title)) > 0),
  summary    text not null default '',
  image      text,
  sections   jsonb not null default '[]'::jsonb check (jsonb_typeof(sections) = 'array'),
  status     text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Site ayarları (anahtar/değer). Herkese açık okunur: gizli bilgi koymayın.
-- ---------------------------------------------------------------------------
create table public.site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Ziyaretçi olayları (Aşama 8'de doldurulur). Kişisel veri tutulmaz.
-- ---------------------------------------------------------------------------
create table public.analytics_events (
  id           bigint generated always as identity primary key,
  event_type   text not null check (event_type in
                 ('page_view', 'perfume_view', 'collection_view', 'favorite_add', 'compare_add', 'article_view')),
  path         text,
  target_slug  text,
  session_hash text,
  created_at   timestamptz not null default now()
);
create index analytics_events_created_idx on public.analytics_events (created_at);
create index analytics_events_type_idx on public.analytics_events (event_type, created_at);

-- ---------------------------------------------------------------------------
-- updated_at tetikleyicileri
-- ---------------------------------------------------------------------------
create trigger collections_updated_at   before update on public.collections    for each row execute function public.set_updated_at();
create trigger perfumes_updated_at      before update on public.perfumes       for each row execute function public.set_updated_at();
create trigger articles_updated_at      before update on public.articles       for each row execute function public.set_updated_at();
create trigger guide_articles_updated_at before update on public.guide_articles for each row execute function public.set_updated_at();
create trigger site_settings_updated_at before update on public.site_settings  for each row execute function public.set_updated_at();
