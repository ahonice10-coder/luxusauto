-- LuxusAuto — bucket médias véhicules (images + vidéos)
-- À exécuter dans Supabase SQL Editor si le bucket n'existe pas encore.

insert into storage.buckets (id, name, public, file_size_limit)
values ('vehicles', 'vehicles', true, 52428800)
on conflict (id) do update
set public = true,
    file_size_limit = 52428800;

drop policy if exists "vehicles_media_select" on storage.objects;
drop policy if exists "vehicles_media_insert" on storage.objects;
drop policy if exists "vehicles_media_update" on storage.objects;
drop policy if exists "vehicles_media_delete" on storage.objects;

create policy "vehicles_media_select"
  on storage.objects for select
  using (bucket_id = 'vehicles');

create policy "vehicles_media_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'vehicles' and public.is_admin());

create policy "vehicles_media_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'vehicles' and public.is_admin());

create policy "vehicles_media_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'vehicles' and public.is_admin());
