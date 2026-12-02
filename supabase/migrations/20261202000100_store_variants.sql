alter table public.store_items
  add column parent_id uuid references public.store_items,
  add column uses_variants boolean not null default false,
  add column color text check (length(trim(color)) between 1 and 60),
  add column size text check (length(trim(size)) between 1 and 40),
  add column color_hex text check (color_hex is null or (color is not null and color_hex ~ '^#[0-9a-fA-F]{6}$')),
  add constraint store_item_variant_shape check (
    (parent_id is null and color is null and size is null and (kind = 'product' or not uses_variants))
    or (parent_id is not null and kind = 'product' and not uses_variants and (color is not null or size is not null))
  );

create unique index store_item_variant_options on public.store_items
  (parent_id, lower(coalesce(trim(color), '')), lower(coalesce(trim(size), ''))) where parent_id is not null;
create index store_order_items_by_item on public.store_order_items (item_id);

grant insert (parent_id, uses_variants, color, size, color_hex) on public.store_items to authenticated;
grant update (uses_variants, color, size, color_hex) on public.store_items to authenticated;

create function public.store_variant_parent_available(target uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.store_items where id = target and kind = 'product'
    and parent_id is null and published and uses_variants)
$$;
revoke all on function public.store_variant_parent_available(uuid) from public, anon, authenticated;
grant execute on function public.store_variant_parent_available(uuid) to anon, authenticated;

alter policy store_items_public on public.store_items using (
  published and (event_at is null or event_at > now())
  and (parent_id is null or public.store_variant_parent_available(parent_id))
);

create function public.validate_store_variant() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  parent public.store_items%rowtype;
begin
  if tg_op = 'UPDATE' and new.parent_id is distinct from old.parent_id then
    raise exception 'Cannot move a store variant' using errcode = '23514';
  end if;

  if new.parent_id is not null then
    if tg_op = 'UPDATE'
      and (lower(trim(new.color)), lower(trim(new.size))) is distinct from (lower(trim(old.color)), lower(trim(old.size)))
      and exists (select 1 from public.store_order_items where item_id = new.id) then
      raise exception 'Cannot change variant options after an order' using errcode = '23514';
    end if;
    if tg_op = 'UPDATE' and (new.parent_id, new.currency, new.kind) is not distinct from (old.parent_id, old.currency, old.kind) then
      return new;
    end if;
    select * into parent from public.store_items where id = new.parent_id for share;
    if not found or parent.parent_id is not null or parent.kind <> 'product'
      or not parent.uses_variants or parent.currency <> new.currency then
      raise exception 'Invalid variant parent or currency' using errcode = '23514';
    end if;
  elsif tg_op = 'UPDATE' and new.currency <> old.currency
    and exists (select 1 from public.store_items where parent_id = new.id) then
    raise exception 'Product currency has associated variants' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.validate_store_variant() from public, anon, authenticated;
create trigger validate_store_variant before insert or update on public.store_items
  for each row execute function public.validate_store_variant();

create function public.snapshot_store_order_variant() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  selected public.store_items%rowtype;
  parent public.store_items%rowtype;
begin
  select * into selected from public.store_items where id = new.item_id for share;
  if not found or selected.uses_variants then
    raise exception 'Select a purchasable item or variant' using errcode = 'P0002';
  end if;
  if selected.parent_id is null then return new; end if;

  select * into parent from public.store_items where id = selected.parent_id for share;
  if not found or not parent.published or not parent.uses_variants then
    raise exception 'Variant unavailable' using errcode = 'P0002';
  end if;
  new.name := parent.name || ' · ' || concat_ws(' / ', selected.color, selected.size);
  return new;
end;
$$;
revoke all on function public.snapshot_store_order_variant() from public, anon, authenticated;
create trigger snapshot_store_order_variant before insert on public.store_order_items
  for each row execute function public.snapshot_store_order_variant();
