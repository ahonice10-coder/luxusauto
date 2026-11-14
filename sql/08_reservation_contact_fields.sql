-- Coordonnées complètes du client enregistrées avec chaque réservation.
-- À exécuter sur une base existante via le SQL Editor Supabase.

alter table public.reservations
  add column if not exists customer_first_name text,
  add column if not exists customer_last_name text,
  add column if not exists customer_phone text;
