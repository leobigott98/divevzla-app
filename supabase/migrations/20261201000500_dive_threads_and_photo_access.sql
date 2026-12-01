alter table public.dive_comments
  add column parent_id uuid,
  add constraint dive_comments_dive_id_id_key unique (dive_id, id),
  add constraint dive_comments_parent_same_dive foreign key (dive_id, parent_id)
    references public.dive_comments(dive_id, id) on delete set null (parent_id);

create index dive_comments_parent_idx on public.dive_comments (dive_id, parent_id);

alter policy "Public readers view explicitly shared photos" on storage.objects
  using (
    bucket_id = 'dive-log-photos'
    -- Hosted Storage can look up metadata before serving an authenticated download.
    and storage.allow_any_operation(array['object.get_authenticated', 'object.get_authenticated_info'])
    and dive_private.can_read_published_dive_photo(name)
  );

create or replace function public.get_dive_interactions(profile_handle text, dive_ids uuid[])
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(d.id::text, jsonb_build_object(
    'likes', (select count(*) from public.dive_likes l where l.dive_id = d.id),
    'liked', exists (select 1 from public.dive_likes l where l.dive_id = d.id and l.user_id = (select auth.uid())),
    'comment_count', (select count(*) from public.dive_comments c where c.dive_id = d.id and c.removed_at is null),
    'comments', coalesce((
      with recursive branches as (
        select c.id, c.parent_id, c.created_at, c.removed_at, c.id as root_id
        from public.dive_comments c where c.dive_id = d.id and c.parent_id is null
        union all
        select c.id, c.parent_id, c.created_at, c.removed_at, b.root_id
        from public.dive_comments c join branches b on b.id = c.parent_id where c.dive_id = d.id
      ), recent as (
        select root_id, max(created_at) filter (where removed_at is null) as activity
        from branches group by root_id having count(*) filter (where removed_at is null) > 0
        order by activity desc, root_id limit 20
      ), visible_tree as (
        select b.id, b.parent_id, r.activity
        from branches b join recent r on r.root_id = b.root_id where b.removed_at is null
        union
        select p.id, p.parent_id, v.activity
        from public.dive_comments p join visible_tree v on v.parent_id = p.id
      )
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'parent_id', c.parent_id, 'removed', c.removed_at is not null,
        'body', case when c.removed_at is null then c.body end, 'created_at', c.created_at,
        'author_name', case when c.removed_at is null then coalesce(a.display_name, 'Buceador') end,
        'author_handle', a.handle, 'own', coalesce(c.author_id = (select auth.uid()), false),
        'reported', exists (select 1 from public.dive_comment_reports r where r.comment_id = c.id and r.reporter_id = (select auth.uid()))
      ) order by v.activity desc, c.created_at, c.id)
      from visible_tree v join public.dive_comments c on c.id = v.id
      left join public.diver_profiles a on a.user_id = c.author_id and a.visible and c.removed_at is null
    ), '[]'::jsonb)
  )), '{}'::jsonb)
  from public.dive_logs d join public.diver_profiles p on p.user_id = d.user_id
  where p.handle = profile_handle and p.visible and d.published_at is not null and d.deleting_at is null
    and d.id = any(dive_ids[1:50]);
$$;

create or replace function public.change_dive_interaction(target_dive uuid, interaction text, target_comment uuid, content text)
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
    when 'reply' then
      if char_length(cleaned) not between 1 and 1000 then raise exception using errcode = '22023', message = 'Invalid reply'; end if;
      perform 1 from public.dive_comments
        where id = target_comment and dive_id = target_dive and removed_at is null
        for share;
      if not found then raise exception using errcode = 'P0002', message = 'Parent comment unavailable'; end if;
      insert into public.dive_comments(dive_id, author_id, body, parent_id)
        values (target_dive, actor, cleaned, target_comment);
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
