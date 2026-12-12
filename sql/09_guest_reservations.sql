-- Autorise les réservations invitées sans rendre les réservations lisibles publiquement.
-- À exécuter après sql/08_reservation_contact_fields.sql sur une base existante.

alter table public.reservations
  alter column user_id drop not null;

alter table public.reservations
  drop constraint if exists reservations_user_id_fkey,
  add constraint reservations_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete set null;

grant insert on public.reservations to anon;

drop policy if exists "reservations_insert_guest" on public.reservations;
create policy "reservations_insert_guest"
  on public.reservations for insert to anon
  with check (
    user_id is null
    and btrim(coalesce(customer_first_name, '')) <> ''
    and btrim(coalesce(customer_last_name, '')) <> ''
    and btrim(coalesce(customer_phone, '')) <> ''
    and status = 'confirmed'
    and amount = (
      select round(v.price * 0.05)
      from public.vehicles v
      where v.id = vehicle_id
    )
  );

drop policy if exists "reservations_insert_guest_authenticated" on public.reservations;
create policy "reservations_insert_guest_authenticated"
  on public.reservations for insert to authenticated
  with check (
    user_id is null
    and btrim(coalesce(customer_first_name, '')) <> ''
    and btrim(coalesce(customer_last_name, '')) <> ''
    and btrim(coalesce(customer_phone, '')) <> ''
    and status = 'confirmed'
    and amount = (
      select round(v.price * 0.05)
      from public.vehicles v
      where v.id = vehicle_id
    )
  );

create or replace function public.notify_on_reservation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_row public.profiles;
  label text;
begin
  label := coalesce(new.vehicle_name, new.vehicle_id);

  if new.user_id is not null then
    insert into public.notifications (user_id, type, title, body, vehicle_id, reservation_id)
    values (
      new.user_id,
      'reservation',
      'Réservation confirmée',
      label || ' · ' || coalesce(new.customer_email, new.customer, ''),
      new.vehicle_id,
      new.id
    );
  end if;

  for admin_row in select * from public.profiles where role = 'admin' loop
    if admin_row.id is distinct from new.user_id then
      insert into public.notifications (user_id, type, title, body, vehicle_id, reservation_id)
      values (
        admin_row.id,
        'reservation',
        'Nouvelle réservation',
        coalesce(new.customer_email, new.customer, 'Client') || ' · ' || label,
        new.vehicle_id,
        new.id
      );
    end if;
  end loop;

  return new;
end;
$$;
