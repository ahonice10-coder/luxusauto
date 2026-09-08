-- LuxusAuto — statut utilisateur (actif / suspendu / supprimé)
-- À exécuter dans Supabase SQL Editor.

alter table public.profiles
  add column if not exists status text not null default 'active'
  check (status in ('active', 'suspended', 'deleted'));

update public.profiles set status = 'active' where status is null;

drop policy if exists "profiles_update_admin" on public.profiles;
drop policy if exists "profiles_delete_admin" on public.profiles;

create policy "profiles_update_admin"
  on public.profiles for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "profiles_delete_admin"
  on public.profiles for delete to authenticated
  using (public.is_admin() and role <> 'admin');
