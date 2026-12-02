create table public.contact_billing_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.partner_organizations,
  enabled boolean not null,
  channels text[] not null check (channels <@ array['instagram','phone','whatsapp','email','website']
    and (not enabled or cardinality(channels) > 0)),
  rate numeric(12,4) not null check (rate >= 0 and (not enabled or rate > 0)),
  currency text not null check (currency in ('USD','VES')),
  duplicate_minutes integer not null check (duplicate_minutes between 1 and 10080),
  created_at timestamptz not null default clock_timestamp()
);
create index on public.contact_billing_rules (organization_id, created_at desc);
alter table public.contact_billing_rules enable row level security;
revoke all on public.contact_billing_rules from anon, authenticated;
grant select, insert on public.contact_billing_rules to authenticated;
create policy contact_rules_read on public.contact_billing_rules for select to authenticated
  using (public.is_dive_partner(organization_id) or (select public.is_dive_admin()));
create policy contact_rules_write on public.contact_billing_rules for insert to authenticated
  with check ((select public.is_dive_admin()));
revoke insert on public.contact_billing_rules from authenticated;
grant insert (organization_id, enabled, channels, rate, currency, duplicate_minutes)
  on public.contact_billing_rules to authenticated;

create table public.contact_clicks (
  id bigint generated always as identity primary key,
  organization_id uuid references public.partner_organizations,
  provider_slug text not null check (provider_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(provider_slug) <= 120),
  channel text not null check (channel in ('instagram','phone','whatsapp','email','website')),
  visitor text not null check (visitor ~ '^[a-f0-9]{64}$'),
  clicked_at timestamptz not null,
  outcome text not null check (outcome in ('billable','duplicate','unconfigured','channel_excluded','unlinked')),
  rule_id uuid references public.contact_billing_rules,
  amount numeric(12,4) not null default 0,
  currency text
);
create index on public.contact_clicks (organization_id, visitor, clicked_at desc) where outcome = 'billable';
create index on public.contact_clicks (clicked_at);
create index on public.contact_clicks (organization_id, clicked_at);
alter table public.contact_clicks enable row level security;
revoke all on public.contact_clicks from anon, authenticated;

create function public.record_contact_click(provider text, contact_channel text, visitor_key text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  org uuid;
  rule public.contact_billing_rules%rowtype;
  recorded_at timestamptz;
  result text;
begin
  select organization_id into org from public.published_partner_directory() where slug = provider;
  perform pg_advisory_xact_lock(hashtextextended('contact:' || provider || ':' || visitor_key, 0));
  recorded_at := clock_timestamp();
  select * into rule from public.contact_billing_rules
    where organization_id = org and created_at <= recorded_at order by created_at desc, id desc limit 1;
  result := case
    when org is null then 'unlinked'
    when not coalesce(rule.enabled, false) then 'unconfigured'
    when not (contact_channel = any(rule.channels)) then 'channel_excluded'
    when exists (select 1 from public.contact_clicks where organization_id = org and visitor = visitor_key
      and outcome = 'billable' and clicked_at > recorded_at - make_interval(mins => rule.duplicate_minutes)) then 'duplicate'
    else 'billable' end;
  insert into public.contact_clicks (organization_id, provider_slug, channel, visitor, clicked_at, outcome, rule_id, amount, currency)
  values (org, provider, contact_channel, visitor_key, recorded_at, result, rule.id,
    case when result = 'billable' then rule.rate else 0 end, case when rule.enabled then rule.currency end);
end;
$$;

create function public.contact_click_totals(from_date timestamptz, until_date timestamptz, own_only boolean default false)
returns table (provider_slug text, channel text, outcome text, currency text, clicks bigint, amount numeric)
language sql stable security definer set search_path = ''
as $$
  select c.provider_slug, c.channel, c.outcome, c.currency, count(*), sum(c.amount)
  from public.contact_clicks c
  where c.clicked_at >= from_date and c.clicked_at < until_date
    and ((not own_only and (select public.is_dive_admin())) or public.is_dive_partner(c.organization_id))
  group by c.provider_slug, c.channel, c.outcome, c.currency
  order by c.provider_slug, c.channel, c.outcome, c.currency
$$;

create table public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.partner_organizations,
  title text not null check (length(trim(title)) between 2 and 120),
  description text not null default '' check (length(description) <= 400),
  image_url text check (image_url ~* '^https://[^[:space:]]+$' and length(image_url) <= 500),
  target_url text not null check (target_url ~* '^https://[^[:space:]]+$' and length(target_url) <= 500),
  button_label text not null check (length(trim(button_label)) between 2 and 40),
  placement text not null check (placement in ('home','directory','shop','events')),
  format text not null check (format in ('banner','popup')),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  model text not null check (model in ('cpc','cpm','fixed')),
  rate numeric(12,4) not null check (rate >= 0),
  currency text not null check (currency in ('USD','VES')),
  enabled boolean not null default false,
  priority integer not null default 0 check (priority between 0 and 1000),
  popup_delay_seconds integer not null default 3 check (popup_delay_seconds between 0 and 60),
  created_at timestamptz not null default now()
);
create index on public.ad_campaigns (organization_id);
create index on public.ad_campaigns (placement, format, priority desc) where enabled;
alter table public.ad_campaigns enable row level security;
revoke all on public.ad_campaigns from anon, authenticated;
grant select on public.ad_campaigns to authenticated;
grant insert (organization_id, title, description, image_url, target_url, button_label, placement, format,
  starts_at, ends_at, model, rate, currency, enabled, priority, popup_delay_seconds) on public.ad_campaigns to authenticated;
grant update (organization_id, title, description, image_url, target_url, button_label, placement, format,
  starts_at, ends_at, model, rate, currency, enabled, priority, popup_delay_seconds) on public.ad_campaigns to authenticated;
create policy ad_campaigns_read on public.ad_campaigns for select to authenticated
  using (public.is_dive_partner(organization_id) or (select public.is_dive_admin()));
create policy ad_campaigns_create on public.ad_campaigns for insert to authenticated
  with check ((select public.is_dive_admin()));
create policy ad_campaigns_edit on public.ad_campaigns for update to authenticated
  using ((select public.is_dive_admin())) with check ((select public.is_dive_admin()));

create table public.ad_events (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.ad_campaigns,
  visitor text not null check (visitor ~ '^[a-f0-9]{64}$'),
  kind text not null check (kind in ('impression','click')),
  placement text not null,
  format text not null,
  recorded_at timestamptz not null,
  amount numeric(16,7) not null default 0 check (amount >= 0)
);
create index on public.ad_events (campaign_id, visitor, kind, recorded_at desc);
create index on public.ad_events (campaign_id, recorded_at);
alter table public.ad_events enable row level security;
revoke all on public.ad_events from anon, authenticated;

create function public.lock_delivered_campaign_terms() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (new.organization_id, new.model, new.rate, new.currency)
      is distinct from (old.organization_id, old.model, old.rate, old.currency)
    and exists (select 1 from public.ad_events where campaign_id = old.id) then
    raise exception 'Campaign has already delivered' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.lock_delivered_campaign_terms() from public, anon, authenticated;
create trigger lock_delivered_campaign_terms before update on public.ad_campaigns
  for each row execute function public.lock_delivered_campaign_terms();

create function public.public_ads(location text)
returns table (id uuid, title text, description text, image_url text, target_url text, button_label text, format text, popup_delay_seconds integer)
language sql stable security definer set search_path = ''
as $$
  select distinct on (c.format) c.id, c.title, c.description, c.image_url, c.target_url, c.button_label, c.format, c.popup_delay_seconds
  from public.ad_campaigns c where c.placement = location and c.enabled
    and c.starts_at <= now() and c.ends_at > now()
  order by c.format, c.priority desc, c.starts_at desc, c.id
$$;

create function public.record_ad_event(campaign uuid, event_kind text, visitor_key text, location text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  ad public.ad_campaigns%rowtype;
  event_time timestamptz;
  charge numeric := 0;
begin
  if event_kind is null or event_kind not in ('impression','click') then return; end if;
  select * into ad from public.ad_campaigns where id = campaign for update;
  if not found then return; end if;
  event_time := clock_timestamp();
  if ad.placement <> location or not ad.enabled or ad.starts_at > event_time or ad.ends_at <= event_time
    or not exists (select 1 from public.public_ads(location) p where p.id = campaign) then return; end if;
  if exists (select 1 from public.ad_events where campaign_id = campaign and visitor = visitor_key
    and kind = event_kind and recorded_at > event_time - interval '30 minutes') then return; end if;
  if ad.model = 'cpc' and event_kind = 'click' then charge := ad.rate;
  elsif ad.model = 'cpm' and event_kind = 'impression' then charge := ad.rate / 1000;
  elsif ad.model = 'fixed' and event_kind = 'impression'
    and not exists (select 1 from public.ad_events where campaign_id = campaign and kind = 'impression') then
    charge := ad.rate;
  end if;
  insert into public.ad_events (campaign_id, visitor, kind, placement, format, recorded_at, amount)
    values (campaign, visitor_key, event_kind, ad.placement, ad.format, event_time, charge);
end;
$$;

create function public.ad_totals(from_date timestamptz, until_date timestamptz)
returns table (campaign_id uuid, placement text, format text, impressions bigint, clicks bigint, amount numeric)
language sql stable security definer set search_path = ''
as $$
  select e.campaign_id, e.placement, e.format,
    count(*) filter (where e.kind = 'impression'), count(*) filter (where e.kind = 'click'), sum(e.amount)
  from public.ad_events e join public.ad_campaigns c on c.id = e.campaign_id
  where e.recorded_at >= from_date and e.recorded_at < until_date
    and ((select public.is_dive_admin()) or public.is_dive_partner(c.organization_id))
  group by e.campaign_id, e.placement, e.format
$$;

create function public.ad_delivered_campaigns() returns table (campaign_id uuid)
language sql stable security definer set search_path = ''
as $$
  select c.id from public.ad_campaigns c
  where (select public.is_dive_admin()) and exists (select 1 from public.ad_events where campaign_id = c.id)
$$;

revoke all on function public.record_contact_click(text, text, text), public.contact_click_totals(timestamptz, timestamptz, boolean),
  public.public_ads(text), public.record_ad_event(uuid, text, text, text), public.ad_totals(timestamptz, timestamptz), public.ad_delivered_campaigns()
  from public, anon, authenticated;
grant execute on function public.record_contact_click(text, text, text), public.record_ad_event(uuid, text, text, text) to service_role;
grant execute on function public.contact_click_totals(timestamptz, timestamptz, boolean), public.ad_totals(timestamptz, timestamptz), public.ad_delivered_campaigns()
  to authenticated;
grant execute on function public.public_ads(text) to anon, authenticated;
