create table public.store_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  kind text not null check (kind in ('product','ticket')),
  name text not null check (length(trim(name)) between 2 and 120),
  description text not null default '' check (length(description) <= 3000),
  image_url text check (image_url ~* '^https://[^[:space:]]+$' and length(image_url) <= 500),
  price_minor integer not null check (price_minor between 0 and 100000000),
  currency text not null check (currency in ('USD','VES')),
  stock integer check (stock >= 0),
  event_at timestamptz,
  location text check (length(location) <= 180),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check ((kind = 'product' and event_at is null and location is null)
    or (kind = 'ticket' and stock is not null and event_at is not null and length(trim(location)) > 0 and location is not null))
);
alter table public.store_items enable row level security;
revoke all on public.store_items from anon, authenticated;
grant select on public.store_items to anon, authenticated;
grant insert (slug, kind, name, description, image_url, price_minor, currency, stock,
  event_at, location, published) on public.store_items to authenticated;
grant update (slug, name, description, image_url, price_minor, currency, stock,
  event_at, location, published) on public.store_items to authenticated;
create policy store_items_public on public.store_items for select to anon, authenticated
  using (published and (event_at is null or event_at > now()));
create policy store_items_admin_read on public.store_items for select to authenticated
  using ((select public.is_dive_admin()));
create policy store_items_admin_insert on public.store_items for insert to authenticated
  with check ((select public.is_dive_admin()));
create policy store_items_admin_update on public.store_items for update to authenticated
  using ((select public.is_dive_admin())) with check ((select public.is_dive_admin()));

create table public.store_orders (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  buyer_id uuid references auth.users on delete set null,
  source_key text not null check (source_key ~ '^[a-f0-9]{64}$'),
  buyer_name text not null check (length(trim(buyer_name)) between 2 and 120 and buyer_name !~ '[[:cntrl:]]'),
  buyer_email text not null check (length(buyer_email) <= 254 and buyer_email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[a-z]{2,}$'),
  buyer_phone text not null check (buyer_phone ~ '^[+0-9 ().-]{7,40}$'
    and length(regexp_replace(buyer_phone, '[^0-9]', '', 'g')) >= 7),
  notes text not null default '' check (length(notes) <= 700),
  currency text not null check (currency in ('USD','VES')),
  total_minor bigint not null check (total_minor >= 0),
  status text not null default 'requested' check (status in ('requested','confirmed','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.store_orders (buyer_email, created_at desc);
create index on public.store_orders (source_key, created_at desc);
create index on public.store_orders (buyer_id, created_at desc);
create index on public.store_orders (status, created_at desc);

create table public.store_order_items (
  order_id uuid not null references public.store_orders,
  item_id uuid not null references public.store_items,
  name text not null,
  kind text not null,
  event_at timestamptz,
  location text,
  quantity integer not null check (quantity between 1 and 20),
  price_minor integer not null,
  stock_allocated boolean not null default false,
  primary key (order_id, item_id)
);

create table public.store_order_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.store_orders,
  status text not null check (status in ('requested','confirmed','completed','cancelled')),
  actor_id uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index on public.store_order_history (order_id, created_at);

create table public.store_email_outbox (
  order_id uuid not null references public.store_orders,
  recipient text not null check (recipient in ('buyer','team')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  last_error text,
  primary key (order_id, recipient)
);
create index on public.store_email_outbox (next_attempt_at) where sent_at is null;

alter table public.store_orders enable row level security;
alter table public.store_order_items enable row level security;
alter table public.store_order_history enable row level security;
alter table public.store_email_outbox enable row level security;
revoke all on public.store_orders, public.store_order_items, public.store_order_history, public.store_email_outbox
  from anon, authenticated;
grant select (id, buyer_id, buyer_name, buyer_email, buyer_phone, notes, currency, total_minor, status, created_at, updated_at)
  on public.store_orders to authenticated;
grant select on public.store_order_items, public.store_order_history, public.store_email_outbox to authenticated;
create policy store_orders_read on public.store_orders for select to authenticated
  using (buyer_id = (select auth.uid()) or (select public.is_dive_admin()));
create policy store_order_items_read on public.store_order_items for select to authenticated
  using (exists (select 1 from public.store_orders where id = order_id));
create policy store_order_history_read on public.store_order_history for select to authenticated
  using ((select public.is_dive_admin()));
create policy store_email_admin_read on public.store_email_outbox for select to authenticated
  using ((select public.is_dive_admin()));

create function public.submit_store_order(order_key uuid, account_id uuid, customer_name text, customer_email text,
  customer_phone text, customer_notes text, cart jsonb, source_key text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  order_id_value uuid;
  email_key text := lower(trim(customer_email));
  selected_count integer := 0;
  item record;
  order_currency text;
  order_total bigint := 0;
begin
  if order_key is null then raise exception 'Missing request key' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('store-order:' || order_key::text, 0));
  select id into order_id_value from public.store_orders
    where request_key = order_key and buyer_email = email_key and buyer_id is not distinct from account_id;
  if found then return order_id_value; end if;
  perform pg_advisory_xact_lock(hashtextextended('store-email:' || email_key, 0));
  perform pg_advisory_xact_lock(hashtextextended('store-source:' || source_key, 0));
  if (select count(*) from public.store_orders where buyer_email = email_key
    and created_at >= now() - interval '1 hour') >= 3 or
    (select count(*) from public.store_orders o where o.source_key = submit_store_order.source_key
      and o.created_at >= now() - interval '1 hour') >= 8 then
    raise exception 'Order rate limit' using errcode = 'P4290';
  end if;
  if jsonb_typeof(cart) is distinct from 'array' or jsonb_array_length(cart) not between 1 and 20 then
    raise exception 'Invalid cart' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_to_recordset(cart) as c(id uuid) group by c.id having count(*) > 1) then
    raise exception 'Duplicate cart item' using errcode = '22023';
  end if;

  for item in
    select i.*, c.quantity, c.quoted_price, c.quoted_currency
    from jsonb_to_recordset(cart) as c(id uuid, quantity integer, quoted_price integer, quoted_currency text)
    join public.store_items i on i.id = c.id order by i.id for share of i
  loop
    if not item.published or (item.event_at is not null and item.event_at <= clock_timestamp())
      or item.quantity is null or item.quantity not between 1 and 20
      or (item.stock is not null and item.stock < item.quantity)
      or item.price_minor is distinct from item.quoted_price or item.currency is distinct from item.quoted_currency then
      raise exception 'Item unavailable or changed' using errcode = 'P0002';
    end if;
    order_currency := coalesce(order_currency, item.currency);
    if order_currency <> item.currency then raise exception 'Mixed currencies' using errcode = '22023'; end if;
    selected_count := selected_count + 1;
    order_total := order_total + item.price_minor::bigint * item.quantity;
  end loop;
  if selected_count <> jsonb_array_length(cart) then raise exception 'Item unavailable' using errcode = 'P0002'; end if;

  insert into public.store_orders (request_key, buyer_id, buyer_name, buyer_email, buyer_phone, notes, currency, total_minor, source_key)
  values (order_key, account_id, trim(customer_name), email_key, trim(customer_phone), customer_notes, order_currency, order_total, source_key)
  returning id into order_id_value;
  insert into public.store_order_items (order_id, item_id, name, kind, event_at, location, quantity, price_minor)
  select order_id_value, i.id, i.name, i.kind, i.event_at, i.location, c.quantity, i.price_minor
  from jsonb_to_recordset(cart) as c(id uuid, quantity integer)
  join public.store_items i on i.id = c.id;
  insert into public.store_order_history (order_id, status, actor_id) values (order_id_value, 'requested', account_id);
  insert into public.store_email_outbox (order_id, recipient) values (order_id_value, 'buyer'), (order_id_value, 'team');
  return order_id_value;
end;
$$;

create function public.update_store_order(target uuid, next_status text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  current_status text;
  line record;
begin
  if not public.is_dive_admin() then raise exception 'Administrator required' using errcode = '42501'; end if;
  select status into current_status from public.store_orders where id = target for update;
  if not found then raise exception 'Order unavailable' using errcode = 'P0002'; end if;
  if current_status = next_status then return; end if;
  if next_status is null or not (
    (current_status = 'requested' and next_status in ('confirmed','cancelled'))
    or (current_status = 'confirmed' and next_status in ('completed','cancelled'))
  ) then raise exception 'Invalid transition' using errcode = '22023'; end if;

  if next_status = 'confirmed' or (current_status = 'confirmed' and next_status = 'cancelled') then
    for line in
      select i.id, i.stock, i.event_at, l.quantity, l.stock_allocated
      from public.store_order_items l join public.store_items i on i.id = l.item_id
      where l.order_id = target order by i.id for update of i
    loop
      if next_status = 'confirmed' then
        if line.event_at <= clock_timestamp() or (line.stock is not null and line.stock < line.quantity) then
          raise exception 'Insufficient stock or event has passed' using errcode = 'P0003';
        end if;
        if line.stock is not null then
          update public.store_items set stock = stock - line.quantity where id = line.id;
          update public.store_order_items set stock_allocated = true where order_id = target and item_id = line.id;
        end if;
      elsif line.stock_allocated and line.stock is not null then
        update public.store_items set stock = stock + line.quantity where id = line.id;
      end if;
    end loop;
  end if;
  update public.store_orders set status = next_status, updated_at = clock_timestamp() where id = target;
  insert into public.store_order_history (order_id, status, actor_id) values (target, next_status, auth.uid());
end;
$$;

create function public.claim_store_emails(target uuid default null)
returns table (order_id uuid, recipient text, attempts integer, buyer_name text, buyer_email text, buyer_phone text,
  notes text, currency text, total_minor bigint, items jsonb)
language sql volatile security definer set search_path = ''
as $$
  with due as (
    select q.order_id, q.recipient from public.store_email_outbox q
    where (target is null or q.order_id = target) and q.sent_at is null
      and q.next_attempt_at <= clock_timestamp() and q.attempts < 10
    order by q.next_attempt_at limit 12 for update skip locked
  ), claimed as (
    update public.store_email_outbox q set attempts = q.attempts + 1, last_error = null,
      next_attempt_at = clock_timestamp() + make_interval(mins => least(60, (2 ^ q.attempts)::integer))
    from due d where q.order_id = d.order_id and q.recipient = d.recipient
    returning q.order_id, q.recipient, q.attempts
  )
  select c.order_id, c.recipient, c.attempts, o.buyer_name, o.buyer_email, o.buyer_phone, o.notes, o.currency, o.total_minor,
    (select jsonb_agg(jsonb_build_object('name', l.name, 'quantity', l.quantity, 'price_minor', l.price_minor) order by l.item_id)
      from public.store_order_items l where l.order_id = o.id)
  from claimed c join public.store_orders o on o.id = c.order_id
$$;

create function public.finish_store_email(target uuid, recipient_kind text, attempt integer, delivery_error text)
returns void language sql volatile security definer set search_path = ''
as $$
  update public.store_email_outbox set last_error = left(delivery_error, 120),
    sent_at = case when delivery_error is null then clock_timestamp() end
  where order_id = target and recipient = recipient_kind and attempts = attempt and sent_at is null
$$;

create function public.retry_store_emails(target uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_dive_admin() then raise exception 'Administrator required' using errcode = '42501'; end if;
  update public.store_email_outbox set attempts = 0, next_attempt_at = clock_timestamp()
  where order_id = target and sent_at is null
    and (next_attempt_at <= clock_timestamp() or last_error is not null);
end;
$$;

revoke all on function public.submit_store_order(uuid, uuid, text, text, text, text, jsonb, text),
  public.claim_store_emails(uuid), public.finish_store_email(uuid, text, integer, text),
  public.update_store_order(uuid, text), public.retry_store_emails(uuid) from public, anon, authenticated;
grant execute on function public.submit_store_order(uuid, uuid, text, text, text, text, jsonb, text),
  public.claim_store_emails(uuid), public.finish_store_email(uuid, text, integer, text) to service_role;
grant execute on function public.update_store_order(uuid, text), public.retry_store_emails(uuid) to authenticated;
