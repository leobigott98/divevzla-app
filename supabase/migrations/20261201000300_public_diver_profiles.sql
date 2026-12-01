create table public.diver_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9][a-z0-9-]{2,29}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  location text not null default '' check (char_length(location) <= 100),
  bio text not null default '' check (char_length(bio) <= 600),
  visible boolean not null default true
);

alter table public.diver_profiles enable row level security;
revoke all on public.diver_profiles from public, anon, authenticated;
grant select on public.diver_profiles to authenticated;
grant insert (handle, display_name, location, bio, visible) on public.diver_profiles to authenticated;
grant update (handle, display_name, location, bio, visible) on public.diver_profiles to authenticated;

create policy "Owners read profile settings" on public.diver_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Owners create profile settings" on public.diver_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Owners update profile settings" on public.diver_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

alter table public.dive_logs
  add column published_at timestamptz,
  add column photos_public boolean not null default false check (not photos_public or published_at is not null),
  add column public_caption text not null default '' check (char_length(public_caption) <= 600);
grant update (published_at, photos_public, public_caption) on public.dive_logs to authenticated;

create index dive_logs_public_owner_idx on public.dive_logs (user_id, dive_date desc, id)
  where published_at is not null and deleting_at is null;

create schema if not exists dive_private;
grant usage on schema dive_private to anon, authenticated;

create function dive_private.can_read_published_dive_photo(object_name text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select pg_catalog.array_length(storage.foldername(object_name), 1) = 2
    and storage.filename(object_name) ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
    and exists (
      select 1 from public.dive_logs as d
      join public.diver_profiles as p on p.user_id = d.user_id
      where p.visible and d.published_at is not null and d.deleting_at is null and d.photos_public
        and d.user_id::text = (storage.foldername(object_name))[1]
        and d.id::text = (storage.foldername(object_name))[2]
    );
$$;
revoke execute on function dive_private.can_read_published_dive_photo(text) from public;
grant execute on function dive_private.can_read_published_dive_photo(text) to anon, authenticated;

create policy "Public readers view explicitly shared photos" on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'dive-log-photos'
    and storage.allow_only_operation('object.get_authenticated')
    and dive_private.can_read_published_dive_photo(name)
  );

create function public.get_public_diver(profile_handle text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'handle', p.handle, 'display_name', p.display_name, 'location', p.location, 'bio', p.bio,
    'dive_count', stats.dive_count, 'site_count', stats.site_count, 'duration_min', stats.duration_min,
    'dives', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', d.id, 'dive_date', d.dive_date, 'site_slug', d.site_slug, 'site_name', d.site_name,
        'depth_m', d.depth_m, 'duration_min', d.duration_min, 'caption', d.public_caption,
        'photos', case when d.photos_public then coalesce((
          select jsonb_agg(storage.filename(o.name) order by o.name)
          from storage.objects as o
          where o.bucket_id = 'dive-log-photos'
            and o.name like d.user_id::text || '/' || d.id::text || '/%'
            and pg_catalog.array_length(storage.foldername(o.name), 1) = 2
            and storage.filename(o.name) ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
        ), '[]'::jsonb) else '[]'::jsonb end
      ) order by d.dive_date desc, d.id)
      from (
        select * from public.dive_logs
        where user_id = p.user_id and published_at is not null and deleting_at is null
        order by dive_date desc, id limit 50
      ) as d
    ), '[]'::jsonb)
  )
  from public.diver_profiles as p
  cross join lateral (
    select count(*) as dive_count, count(distinct coalesce(site_slug, lower(site_name))) as site_count,
      coalesce(sum(duration_min), 0) as duration_min
    from public.dive_logs
    where user_id = p.user_id and published_at is not null and deleting_at is null
  ) as stats
  where p.handle = profile_handle and p.visible;
$$;

create function public.get_published_dive_photo_path(profile_handle text, dive_id uuid, filename text) returns text
language sql stable security definer set search_path = ''
as $$
  select d.user_id::text || '/' || d.id::text || '/' || filename
  from public.dive_logs as d
  join public.diver_profiles as p on p.user_id = d.user_id
  where p.handle = profile_handle and p.visible and d.id = dive_id
    and d.published_at is not null and d.deleting_at is null and d.photos_public
    and filename ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
    and exists (
      select 1 from storage.objects o
      where o.bucket_id = 'dive-log-photos'
        and o.name = d.user_id::text || '/' || d.id::text || '/' || filename
    );
$$;

revoke execute on function public.get_public_diver(text) from public;
revoke execute on function public.get_published_dive_photo_path(text, uuid, text) from public;
grant execute on function public.get_public_diver(text) to anon, authenticated;
grant execute on function public.get_published_dive_photo_path(text, uuid, text) to anon, authenticated;
