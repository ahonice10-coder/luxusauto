-- LuxusAuto — suppression véhicule (admin)
-- À exécuter dans le SQL Editor si la suppression échoue (réservations / favoris liés).

-- Cascade : supprimer les réservations quand le véhicule est supprimé
alter table public.reservations
  drop constraint if exists reservations_vehicle_id_fkey;

alter table public.reservations
  add constraint reservations_vehicle_id_fkey
  foreign key (vehicle_id) references public.vehicles(id) on delete cascade;

grant delete on public.reservations to authenticated;

drop policy if exists "reservations_delete_admin" on public.reservations;
create policy "reservations_delete_admin"
  on public.reservations for delete to authenticated
  using (public.is_admin());

drop policy if exists "favorites_delete_admin" on public.favorites;
create policy "favorites_delete_admin"
  on public.favorites for delete to authenticated
  using (public.is_admin());

-- Suppression atomique côté admin (contourne les blocages RLS sur favoris / réservations)
create or replace function public.delete_vehicle_admin(p_vehicle_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  delete from public.favorites where vehicle_id = p_vehicle_id;
  delete from public.reservations where vehicle_id = p_vehicle_id;
  delete from public.vehicles where id = p_vehicle_id;
end;
$$;

grant execute on function public.delete_vehicle_admin(text) to authenticated;
