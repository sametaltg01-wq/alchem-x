-- Ziyaretçi istatistikleri. Kişisel veri tutulmaz: IP, kullanıcı ajanı, çerez, kimlik YOK.
-- Yalnızca olay türü, sayfa yolu, hedef (parfüm/koleksiyon/yazı slug'ı) ve tarayıcı sekmesine özgü rastgele oturum kodu.

create or replace function public.track_event(p_type text, p_path text, p_slug text, p_session text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_path    text := nullif(btrim(coalesce(p_path, '')), '');
  v_slug    text := nullif(btrim(coalesce(p_slug, '')), '');
  v_session text := nullif(btrim(coalesce(p_session, '')), '');
begin
  if p_type is null or p_type not in
     ('page_view', 'perfume_view', 'collection_view', 'favorite_add', 'compare_add', 'article_view') then
    return;
  end if;
  if v_session is null or v_session !~ '^[a-zA-Z0-9]{8,64}$' then return; end if;

  -- Yol biçimi: yalnızca site içi, sorgu dizesiz, panel ve API hariç
  if v_path is not null and (v_path !~ '^/[a-z0-9/_-]{0,150}$' or v_path like '/admin%' or v_path like '/api%') then
    return;
  end if;
  if p_type = 'page_view' and v_path is null then return; end if;

  -- Hedef gerçekten var olan yayınlanmış içerik olmalı (rastgele metin yazılamaz)
  if p_type in ('perfume_view', 'favorite_add', 'compare_add') then
    if v_slug is null or not exists (select 1 from public.perfumes where slug = v_slug and status = 'published') then return; end if;
  elsif p_type = 'collection_view' then
    if v_slug is null or not exists (select 1 from public.collections where slug = v_slug) then return; end if;
  elsif p_type = 'article_view' then
    if v_slug is null or not exists (
      select 1 from public.articles where slug = v_slug and status = 'published' and published_at <= now()
    ) then return; end if;
  else
    v_slug := null;
  end if;
  if p_type in ('favorite_add', 'compare_add') then v_path := null; end if;

  -- Sel koruması: genel dakikalık üst sınır ve oturum başına saatlik üst sınır
  if (select count(*) from public.analytics_events where created_at > now() - interval '1 minute') >= 1000 then return; end if;
  if (select count(*) from public.analytics_events where session_hash = v_session and created_at > now() - interval '1 hour') >= 300 then return; end if;

  -- Yinelenen olay: aynı oturum, aynı olay, aynı hedef, 30 dakika içinde bir kez sayılır
  if exists (
    select 1 from public.analytics_events
    where session_hash = v_session and event_type = p_type
      and path is not distinct from v_path and target_slug is not distinct from v_slug
      and created_at > now() - interval '30 minutes'
  ) then return; end if;

  insert into public.analytics_events (event_type, path, target_slug, session_hash)
  values (p_type, v_path, v_slug, v_session);
end $$;

revoke all on function public.track_event(text, text, text, text) from public;
grant execute on function public.track_event(text, text, text, text) to anon, authenticated;

-- Yönetici özeti. Dönemler: daily (son 30 gün), weekly (son 12 hafta), monthly (son 12 ay). Saat dilimi: Europe/Istanbul.
create or replace function public.admin_analytics(p_period text default 'daily')
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_tz    constant text := 'Europe/Istanbul';
  v_unit  text;
  v_step  interval;
  v_start timestamp;
  v_from  timestamptz;
  v_series jsonb; v_pages jsonb; v_perfumes jsonb; v_collections jsonb; v_articles jsonb; v_totals jsonb;
begin
  if not public.is_admin() then
    raise exception 'Bu işlem için yetkiniz yok.' using errcode = '42501';
  end if;

  if p_period = 'weekly' then
    v_unit := 'week';  v_step := interval '1 week';  v_start := date_trunc('week',  now() at time zone v_tz) - interval '11 weeks';
  elsif p_period = 'monthly' then
    v_unit := 'month'; v_step := interval '1 month'; v_start := date_trunc('month', now() at time zone v_tz) - interval '11 months';
  else
    p_period := 'daily';
    v_unit := 'day';   v_step := interval '1 day';   v_start := date_trunc('day',   now() at time zone v_tz) - interval '29 days';
  end if;
  v_from := v_start at time zone v_tz;

  select coalesce(jsonb_agg(row_to_json(s) order by s.bucket), '[]'::jsonb) into v_series from (
    select to_char(b.bucket, 'YYYY-MM-DD') as bucket,
           count(e.id) filter (where e.event_type = 'page_view')       as page_view,
           count(e.id) filter (where e.event_type = 'perfume_view')    as perfume_view,
           count(e.id) filter (where e.event_type = 'collection_view') as collection_view,
           count(e.id) filter (where e.event_type = 'article_view')    as article_view,
           count(e.id) filter (where e.event_type = 'favorite_add')    as favorite_add,
           count(e.id) filter (where e.event_type = 'compare_add')     as compare_add
    from generate_series(v_start, now() at time zone v_tz, v_step) as b(bucket)
    left join public.analytics_events e
      on date_trunc(v_unit, e.created_at at time zone v_tz) = b.bucket and e.created_at >= v_from
    group by b.bucket
  ) s;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_pages from (
    select path as label, path as slug, count(*) as n from public.analytics_events
    where event_type = 'page_view' and created_at >= v_from group by path order by n desc, path limit 10) t;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_perfumes from (
    select e.target_slug as slug, coalesce(p.name, e.target_slug) as label, count(*) as n
    from public.analytics_events e left join public.perfumes p on p.slug = e.target_slug
    where e.event_type = 'perfume_view' and e.created_at >= v_from
    group by e.target_slug, p.name order by n desc, label limit 10) t;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_collections from (
    select e.target_slug as slug, coalesce(c.name, e.target_slug) as label, count(*) as n
    from public.analytics_events e left join public.collections c on c.slug = e.target_slug
    where e.event_type = 'collection_view' and e.created_at >= v_from
    group by e.target_slug, c.name order by n desc, label limit 10) t;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_articles from (
    select e.target_slug as slug, coalesce(a.title, e.target_slug) as label, count(*) as n
    from public.analytics_events e left join public.articles a on a.slug = e.target_slug
    where e.event_type = 'article_view' and e.created_at >= v_from
    group by e.target_slug, a.title order by n desc, label limit 10) t;

  select jsonb_build_object(
    'page_view',       count(*) filter (where event_type = 'page_view'       and created_at >= v_from),
    'perfume_view',    count(*) filter (where event_type = 'perfume_view'    and created_at >= v_from),
    'collection_view', count(*) filter (where event_type = 'collection_view' and created_at >= v_from),
    'article_view',    count(*) filter (where event_type = 'article_view'    and created_at >= v_from),
    'favorite_add',    count(*) filter (where event_type = 'favorite_add'    and created_at >= v_from),
    'compare_add',     count(*) filter (where event_type = 'compare_add'     and created_at >= v_from),
    'page_view_all_time', count(*) filter (where event_type = 'page_view')
  ) into v_totals from public.analytics_events;

  return jsonb_build_object('period', p_period, 'series', v_series, 'topPages', v_pages, 'topPerfumes', v_perfumes,
    'topCollections', v_collections, 'topArticles', v_articles, 'totals', v_totals);
end $$;

revoke all on function public.admin_analytics(text) from public, anon;
grant execute on function public.admin_analytics(text) to authenticated;

-- İsteğe bağlı bakım: 13 aydan eski olayları temizler (SQL Editor'den veya pg_cron ile çalıştırılır).
-- delete from public.analytics_events where created_at < now() - interval '13 months';
