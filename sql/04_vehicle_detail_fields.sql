-- Champs affichés sur la fiche véhicule publique (fuel, propriétaires, mois d'immatriculation)
alter table public.vehicles
  add column if not exists fuel text,
  add column if not exists previous_owners integer,
  add column if not exists registration_month integer not null default 1;
