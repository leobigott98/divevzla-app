create type public.account_role as enum ('diver', 'partner', 'editor', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  role public.account_role not null default 'diver'
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "Read own account" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "Edit own account" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create function public.create_account_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 100));
  return new;
end;
$$;

revoke all on function public.create_account_profile() from public, anon, authenticated;

create trigger create_account_profile
  after insert on auth.users for each row execute function public.create_account_profile();

insert into public.profiles (id, display_name)
select id, left(coalesce(raw_user_meta_data ->> 'display_name', ''), 100)
from auth.users
on conflict (id) do nothing;
