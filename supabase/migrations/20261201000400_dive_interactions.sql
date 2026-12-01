create table public.dive_likes (
  dive_id uuid not null references public.dive_logs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (dive_id, user_id)
);

create table public.dive_comments (
  id uuid primary key default gen_random_uuid(),
  dive_id uuid not null references public.dive_logs(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  removed_at timestamptz
);
create index dive_comments_visible_idx on public.dive_comments (dive_id, created_at desc, id)
  where removed_at is null;

create table public.dive_comment_reports (
  comment_id uuid not null references public.dive_comments(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(btrim(reason)) between 5 and 500),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  primary key (comment_id, reporter_id)
);
create index dive_comment_reports_open_idx on public.dive_comment_reports (created_at, comment_id)
  where reviewed_at is null;

alter table public.dive_likes enable row level security;
alter table public.dive_comments enable row level security;
alter table public.dive_comment_reports enable row level security;
revoke all on public.dive_likes, public.dive_comments, public.dive_comment_reports from public, anon, authenticated;

create function public.get_dive_interactions(profile_handle text, dive_ids uuid[])
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(d.id::text, jsonb_build_object(
    'likes', (select count(*) from public.dive_likes l where l.dive_id = d.id),
    'liked', exists (select 1 from public.dive_likes l where l.dive_id = d.id and l.user_id = (select auth.uid())),
    'comment_count', (select count(*) from public.dive_comments c where c.dive_id = d.id and c.removed_at is null),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'body', c.body, 'created_at', c.created_at, 'author_name', coalesce(a.display_name, 'Buceador'),
        'author_handle', a.handle, 'own', coalesce(c.author_id = (select auth.uid()), false),
        'reported', exists (select 1 from public.dive_comment_reports r where r.comment_id = c.id and r.reporter_id = (select auth.uid()))
      ) order by c.created_at desc, c.id)
      from (
        select id, author_id, body, created_at from public.dive_comments
        where dive_id = d.id and removed_at is null order by created_at desc, id limit 20
      ) c left join public.diver_profiles a on a.user_id = c.author_id and a.visible
    ), '[]'::jsonb)
  )), '{}'::jsonb)
  from public.dive_logs d join public.diver_profiles p on p.user_id = d.user_id
  where p.handle = profile_handle and p.visible and d.published_at is not null and d.deleting_at is null
    and d.id = any(dive_ids[1:50]);
$$;

create function public.change_dive_interaction(target_dive uuid, interaction text, target_comment uuid, content text)
returns void language plpgsql volatile security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  cleaned text := btrim(coalesce(content, ''));
begin
  if actor is null then raise exception using errcode = '42501', message = 'Login required'; end if;
  if not exists (
    select 1 from public.dive_logs d join public.diver_profiles p on p.user_id = d.user_id
    where d.id = target_dive and d.published_at is not null and d.deleting_at is null and p.visible
  ) then raise exception using errcode = 'P0002', message = 'Published dive unavailable'; end if;

  case interaction
    when 'like' then
      insert into public.dive_likes(dive_id, user_id) values (target_dive, actor) on conflict do nothing;
    when 'unlike' then
      delete from public.dive_likes where dive_id = target_dive and user_id = actor;
    when 'comment' then
      if char_length(cleaned) not between 1 and 1000 then raise exception using errcode = '22023', message = 'Invalid comment'; end if;
      insert into public.dive_comments(dive_id, author_id, body) values (target_dive, actor, cleaned);
    when 'report' then
      if char_length(cleaned) not between 5 and 500 then raise exception using errcode = '22023', message = 'Invalid report'; end if;
      perform 1 from public.dive_comments
        where id = target_comment and dive_id = target_dive and removed_at is null and author_id <> actor
        for share;
      if not found then raise exception using errcode = 'P0002', message = 'Comment unavailable'; end if;
      insert into public.dive_comment_reports(comment_id, reporter_id, reason)
        values (target_comment, actor, cleaned)
        on conflict (comment_id, reporter_id) do nothing;
    else raise exception using errcode = '22023', message = 'Unknown interaction';
  end case;
end;
$$;

create function public.get_dive_comment_reports()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') then
    raise exception using errcode = '42501', message = 'Moderator access required';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'comment_id', queue.id, 'body', queue.body, 'site_name', queue.site_name,
      'handle', queue.handle, 'dive_id', queue.dive_id, 'report_count', queue.report_count, 'reasons', queue.reasons
    ) order by queue.oldest)
    from (
      select c.id, c.body, d.site_name, p.handle, d.id as dive_id,
        count(*) as report_count, min(r.created_at) as oldest,
        (array_agg(r.reason order by r.created_at, r.reporter_id))[1:10] as reasons
      from public.dive_comment_reports r
      join public.dive_comments c on c.id = r.comment_id
      join public.dive_logs d on d.id = c.dive_id
      left join public.diver_profiles p on p.user_id = d.user_id and p.visible and d.published_at is not null and d.deleting_at is null
      where r.reviewed_at is null and c.removed_at is null
      group by c.id, d.id, p.handle
      order by oldest limit 50
    ) queue
  ), '[]'::jsonb);
end;
$$;

create function public.moderate_dive_comment(target_comment uuid, decision text)
returns void language plpgsql volatile security definer set search_path = ''
as $$
declare actor uuid := auth.uid();
begin
  if not exists (select 1 from public.profiles where id = actor and role = 'admin') then
    raise exception using errcode = '42501', message = 'Moderator access required';
  end if;
  if decision is null or decision not in ('keep', 'remove') then
    raise exception using errcode = '22023', message = 'Unknown moderation decision';
  end if;
  perform 1 from public.dive_comments where id = target_comment for update;
  update public.dive_comment_reports set reviewed_at = now(), reviewed_by = actor
    where comment_id = target_comment and reviewed_at is null;
  if not found then raise exception using errcode = 'P0002', message = 'No pending reports'; end if;
  if decision = 'remove' then
    update public.dive_comments set removed_at = now() where id = target_comment and removed_at is null;
  end if;
end;
$$;

revoke execute on function public.get_dive_interactions(text, uuid[]), public.change_dive_interaction(uuid, text, uuid, text),
  public.get_dive_comment_reports(), public.moderate_dive_comment(uuid, text) from public, anon, authenticated;
grant execute on function public.get_dive_interactions(text, uuid[]) to anon, authenticated;
grant execute on function public.change_dive_interaction(uuid, text, uuid, text),
  public.get_dive_comment_reports(), public.moderate_dive_comment(uuid, text) to authenticated;
