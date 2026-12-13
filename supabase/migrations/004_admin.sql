-- Yönetim paneli desteği: parfüm sıralaması ve parfümü tek işlemde kaydeden fonksiyon.

alter table public.perfumes add column if not exists sort_order integer not null default 0;
update public.perfumes p set sort_order = s.rn
from (select id, row_number() over (order by created_at, name) as rn from public.perfumes) s
where p.id = s.id and p.sort_order = 0;

-- Parfüm + notalar + akorlar tek işlemde kaydedilir. SECURITY INVOKER: RLS geçerlidir
-- ve ayrıca is_admin() burada da doğrulanır.
create or replace function public.admin_save_perfume(p jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id   uuid := nullif(p->>'id', '')::uuid;
  v_layer text;
  v_name  text;
  v_note  uuid;
  i       integer;
begin
  if not public.is_admin() then
    raise exception 'Bu işlem için yetkiniz yok.' using errcode = '42501';
  end if;

  if v_id is null then
    insert into public.perfumes (
      name, slug, collection_id, tagline, description, story, inspiration, nose_note, gender, volume,
      fragrance_family, has_pyramid, sweetness, freshness, woodiness, intensity, longevity, projection,
      extra_ratings, season, occasion, main_image, gallery_images, is_limited, is_featured, status, sort_order
    ) values (
      btrim(p->>'name'), btrim(p->>'slug'), nullif(p->>'collection_id', '')::uuid,
      coalesce(p->>'tagline', ''), coalesce(p->>'description', ''), coalesce(p->>'story', ''),
      coalesce(p->>'inspiration', ''), coalesce(p->>'nose_note', ''),
      nullif(p->>'gender', ''), nullif(btrim(coalesce(p->>'volume', '')), ''),
      coalesce(array(select jsonb_array_elements_text(p->'fragrance_family')), '{}'),
      coalesce((p->>'has_pyramid')::boolean, true),
      nullif(p->>'sweetness', '')::smallint, nullif(p->>'freshness', '')::smallint,
      nullif(p->>'woodiness', '')::smallint, nullif(p->>'intensity', '')::smallint,
      nullif(p->>'longevity', '')::smallint, nullif(p->>'projection', '')::smallint,
      coalesce(p->'extra_ratings', '[]'::jsonb),
      coalesce(array(select jsonb_array_elements_text(p->'season')), '{}'),
      coalesce(array(select jsonb_array_elements_text(p->'occasion')), '{}'),
      nullif(p->>'main_image', ''),
      coalesce(array(select jsonb_array_elements_text(p->'gallery_images')), '{}'),
      coalesce((p->>'is_limited')::boolean, false), coalesce((p->>'is_featured')::boolean, false),
      coalesce(p->>'status', 'draft'),
      coalesce((select max(sort_order) + 1 from public.perfumes), 1)
    ) returning id into v_id;
  else
    update public.perfumes set
      name = btrim(p->>'name'), slug = btrim(p->>'slug'),
      collection_id = nullif(p->>'collection_id', '')::uuid,
      tagline = coalesce(p->>'tagline', ''), description = coalesce(p->>'description', ''),
      story = coalesce(p->>'story', ''), inspiration = coalesce(p->>'inspiration', ''),
      nose_note = coalesce(p->>'nose_note', ''),
      gender = nullif(p->>'gender', ''), volume = nullif(btrim(coalesce(p->>'volume', '')), ''),
      fragrance_family = coalesce(array(select jsonb_array_elements_text(p->'fragrance_family')), '{}'),
      has_pyramid = coalesce((p->>'has_pyramid')::boolean, true),
      sweetness = nullif(p->>'sweetness', '')::smallint, freshness = nullif(p->>'freshness', '')::smallint,
      woodiness = nullif(p->>'woodiness', '')::smallint, intensity = nullif(p->>'intensity', '')::smallint,
      longevity = nullif(p->>'longevity', '')::smallint, projection = nullif(p->>'projection', '')::smallint,
      extra_ratings = coalesce(p->'extra_ratings', '[]'::jsonb),
      season = coalesce(array(select jsonb_array_elements_text(p->'season')), '{}'),
      occasion = coalesce(array(select jsonb_array_elements_text(p->'occasion')), '{}'),
      main_image = nullif(p->>'main_image', ''),
      gallery_images = coalesce(array(select jsonb_array_elements_text(p->'gallery_images')), '{}'),
      is_limited = coalesce((p->>'is_limited')::boolean, false),
      is_featured = coalesce((p->>'is_featured')::boolean, false),
      status = coalesce(p->>'status', 'draft')
    where id = v_id;
    if not found then
      raise exception 'Parfüm bulunamadı.' using errcode = 'P0002';
    end if;
  end if;

  delete from public.perfume_notes where perfume_id = v_id;
  delete from public.perfume_accords where perfume_id = v_id;

  foreach v_layer in array array['top', 'heart', 'base'] loop
    i := 0;
    for v_name in select btrim(x) from jsonb_array_elements_text(coalesce(p->'notes'->v_layer, '[]'::jsonb)) x loop
      continue when v_name = '';
      select id into v_note from public.notes where lower(name) = lower(v_name);
      if v_note is null then
        insert into public.notes (name) values (v_name) returning id into v_note;
      end if;
      insert into public.perfume_notes (perfume_id, note_id, layer, position)
      values (v_id, v_note, v_layer, i) on conflict do nothing;
      i := i + 1;
    end loop;
  end loop;

  i := 0;
  for v_name in select btrim(x) from jsonb_array_elements_text(coalesce(p->'accords', '[]'::jsonb)) x loop
    continue when v_name = '';
    insert into public.perfume_accords (perfume_id, name, position) values (v_id, v_name, i);
    i := i + 1;
  end loop;

  return v_id;
end $$;

revoke all on function public.admin_save_perfume(jsonb) from public, anon;
grant execute on function public.admin_save_perfume(jsonb) to authenticated;
