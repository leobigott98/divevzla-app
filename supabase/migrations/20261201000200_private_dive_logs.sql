create table public.dive_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dive_date date not null,
  site_slug text check (site_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(site_slug) <= 255),
  site_name text not null check (char_length(btrim(site_name)) between 1 and 255),
  depth_m numeric(5, 1) not null check (depth_m > 0 and depth_m <= 999),
  duration_min integer not null check (duration_min between 1 and 1440),
  notes text not null default '' check (char_length(notes) <= 4000),
  deleting_at timestamptz,
  created_at timestamptz not null default now()
);

create index dive_logs_owner_date_idx on public.dive_logs (user_id, dive_date desc, created_at desc);

alter table public.dive_logs enable row level security;
revoke all on public.dive_logs from public, anon, authenticated;
grant select, delete on public.dive_logs to authenticated;
grant insert (dive_date, site_slug, site_name, depth_m, duration_min, notes) on public.dive_logs to authenticated;
grant update (dive_date, site_slug, site_name, depth_m, duration_min, notes, deleting_at) on public.dive_logs to authenticated;

create policy "Owners read their logs" on public.dive_logs for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Owners create their logs" on public.dive_logs for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Owners update their logs" on public.dive_logs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Owners delete their logs" on public.dive_logs for delete to authenticated
  using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dive-log-photos', 'dive-log-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Owners list their log photos" on storage.objects for select to authenticated
  using (bucket_id = 'dive-log-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Owners upload photos to their active logs" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'dive-log-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 2
    and storage.filename(name) ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
    and exists (
      select 1 from public.dive_logs as dive
      where dive.id::text = (storage.foldername(name))[2]
        and dive.user_id = (select auth.uid())
        and dive.deleting_at is null
    )
  );

create policy "Owners remove their log photos" on storage.objects for delete to authenticated
  using (bucket_id = 'dive-log-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
