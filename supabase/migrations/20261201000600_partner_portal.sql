create function public.is_dive_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
$$;
revoke all on function public.is_dive_admin() from public, anon, authenticated;
grant execute on function public.is_dive_admin() to authenticated;

create table public.partner_organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  created_at timestamptz not null default now()
);

create table public.partner_memberships (
  organization_id uuid not null references public.partner_organizations,
  user_id uuid not null references auth.users on delete cascade,
  primary key (organization_id, user_id)
);
create index on public.partner_memberships (user_id);

create function public.is_dive_partner(target uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.partner_memberships
    where organization_id = target and user_id = (select auth.uid()))
$$;
revoke all on function public.is_dive_partner(uuid) from public, anon, authenticated;
grant execute on function public.is_dive_partner(uuid) to authenticated;

create table public.partner_revisions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.partner_organizations,
  author_id uuid references auth.users on delete set null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  kind text not null check (kind in ('dive_center', 'shop')),
  name text not null check (length(trim(name)) between 2 and 120),
  location text not null check (length(location) <= 150),
  specialty text not null check (length(trim(specialty)) between 2 and 500),
  instagram text check (instagram ~* '^https://(www\.)?instagram\.com/[a-z0-9_.]+/?$' and length(instagram) <= 250),
  phone text check (phone ~ '^\+[0-9]{8,16}$'),
  whatsapp text check (whatsapp ~ '^\+[0-9]{8,16}$'),
  email text check (email ~* '^[^[:space:]@:?&#]+@[^[:space:]@:?&#]+\.[a-z]{2,}$' and length(email) <= 254),
  website text check (website ~* '^https://[^[:space:]]+$' and length(website) <= 500),
  logo_path text check (logo_path ~* '^https://[^[:space:]]+$' and length(logo_path) <= 500),
  destination_slug text check (destination_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(destination_slug) <= 100),
  claim_slug text check (claim_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(claim_slug) <= 120),
  review_note text check (length(review_note) <= 500),
  reviewed_by uuid references auth.users on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (coalesce(instagram, phone, whatsapp, email, website) is not null)
);
create unique index on public.partner_revisions (organization_id) where status = 'pending';
create index on public.partner_revisions (organization_id, reviewed_at desc) where status = 'approved';

alter table public.partner_organizations enable row level security;
alter table public.partner_memberships enable row level security;
alter table public.partner_revisions enable row level security;
revoke all on public.partner_organizations, public.partner_memberships, public.partner_revisions from anon, authenticated;
grant select on public.partner_organizations, public.partner_revisions to authenticated;
create policy partner_read_organizations on public.partner_organizations for select to authenticated
  using (public.is_dive_partner(id) or (select public.is_dive_admin()));
create policy partner_read_revisions on public.partner_revisions for select to authenticated
  using (public.is_dive_partner(organization_id) or (select public.is_dive_admin()));

create function public.submit_partner_revision(target uuid, details jsonb) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  organization uuid := target;
  request_id uuid;
begin
  if actor is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if target is null then
    perform pg_advisory_xact_lock(hashtextextended('partner-registration:' || actor::text, 0));
    if exists (select 1 from public.partner_memberships where user_id = actor) then
      raise exception 'Account already has an organization' using errcode = '23505';
    end if;
    organization := gen_random_uuid();
    insert into public.partner_organizations (id, slug)
      values (organization, 'aliado-' || organization::text);
    insert into public.partner_memberships (organization_id, user_id) values (organization, actor);
  elsif not public.is_dive_partner(target) then
    raise exception 'Organization access denied' using errcode = '42501';
  end if;
  perform 1 from public.partner_organizations where id = organization for update;
  if not found then raise exception 'Organization unavailable' using errcode = 'P0002'; end if;

  insert into public.partner_revisions (organization_id, author_id, kind, name, location, specialty,
    instagram, phone, whatsapp, email, website, logo_path, destination_slug, claim_slug)
  values (organization, actor, details->>'kind', trim(details->>'name'), coalesce(trim(details->>'location'), ''),
    trim(details->>'specialty'), nullif(trim(details->>'instagram'), ''), nullif(trim(details->>'phone'), ''),
    nullif(trim(details->>'whatsapp'), ''), nullif(trim(details->>'email'), ''),
    nullif(trim(details->>'website'), ''), nullif(trim(details->>'logo_path'), ''),
    nullif(trim(details->>'destination_slug'), ''),
    case when not exists (select 1 from public.partner_revisions where organization_id = organization and status = 'approved')
      then nullif(trim(details->>'claim_slug'), '') end)
  returning id into request_id;
  return request_id;
end;
$$;

create function public.review_partner_revision(request_id uuid, decision text, note text, published_slug text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  revision public.partner_revisions%rowtype;
begin
  if not public.is_dive_admin() then raise exception 'Administrator required' using errcode = '42501'; end if;
  if decision is null or decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision' using errcode = '22023';
  end if;
  select * into revision from public.partner_revisions where id = request_id and status = 'pending';
  if not found then raise exception 'Request already reviewed' using errcode = 'P0002'; end if;
  perform 1 from public.partner_organizations where id = revision.organization_id for update;
  select * into revision from public.partner_revisions where id = request_id and status = 'pending' for update;
  if not found then raise exception 'Request already reviewed' using errcode = 'P0002'; end if;
  if decision = 'rejected' and coalesce(trim(note), '') = '' then
    raise exception 'Review note required' using errcode = '22023';
  end if;
  if decision = 'approved' then
    if not exists (select 1 from public.partner_revisions
      where organization_id = revision.organization_id and status = 'approved') then
      if revision.claim_slug is not null and published_slug is distinct from revision.claim_slug then
        raise exception 'Verify the claimed directory entry' using errcode = '22023';
      end if;
      if published_slug is not null then
        update public.partner_organizations set slug = published_slug where id = revision.organization_id;
      end if;
    end if;
    update public.profiles set role = 'partner' where role = 'diver' and id in (
      select user_id from public.partner_memberships where organization_id = revision.organization_id
    );
  end if;
  update public.partner_revisions set status = decision, review_note = nullif(trim(note), ''),
    reviewed_by = auth.uid(), reviewed_at = now() where id = request_id;
end;
$$;

create function public.published_partner_directory()
returns table (organization_id uuid, slug text, kind text, name text, location text, specialty text,
  instagram text, phone text, whatsapp text, email text, website text, logo_path text, destination_slug text)
language sql stable security definer set search_path = ''
as $$
  select o.id, o.slug, r.kind, r.name, r.location, r.specialty, r.instagram, r.phone, r.whatsapp,
    r.email, r.website, r.logo_path, r.destination_slug
  from public.partner_organizations o
  cross join lateral (
    select * from public.partner_revisions where organization_id = o.id and status = 'approved'
    order by reviewed_at desc, id desc limit 1
  ) r
$$;

create function public.my_partner_organizations() returns setof public.partner_organizations
language sql stable security definer set search_path = ''
as $$
  select o.* from public.partner_organizations o join public.partner_memberships m on m.organization_id = o.id
  where m.user_id = (select auth.uid()) order by o.created_at desc
$$;

create function public.partner_review_context(request_ids uuid[])
returns table (revision_id uuid, author_email text, published_slug text)
language sql stable security definer set search_path = ''
as $$
  select r.id, u.email::text, d.slug
  from public.partner_revisions r
  left join auth.users u on u.id = r.author_id
  left join public.published_partner_directory() d on d.organization_id = r.organization_id
  where (select public.is_dive_admin()) and r.id = any(request_ids)
$$;

revoke all on function public.submit_partner_revision(uuid, jsonb), public.review_partner_revision(uuid, text, text, text),
  public.published_partner_directory(), public.my_partner_organizations(), public.partner_review_context(uuid[])
  from public, anon, authenticated;
grant execute on function public.submit_partner_revision(uuid, jsonb), public.review_partner_revision(uuid, text, text, text),
  public.my_partner_organizations(), public.partner_review_context(uuid[])
  to authenticated;
grant execute on function public.published_partner_directory() to anon, authenticated, service_role;
