# Supabase — LuxusAuto

Les clés restent dans `.env.local` (jamais dans git).

## 1. Vider puis recréer (SQL Editor)

1. Coller et Run **`sql/00_reset.sql`**
2. Coller et Run **`sql/01_schema.sql`**
3. Si la base existait déjà (sans reset) : Run **`sql/03_vehicle_images.sql`** (colonne `images` + galeries)
4. Si la suppression d’un véhicule échoue côté admin : Run **`sql/07_vehicle_delete_cascade.sql`**
5. Pour ajouter les coordonnées demandées au formulaire de réservation sur une base existante : Run **`sql/08_reservation_contact_fields.sql`**
6. Pour autoriser les réservations sans compte sur une base existante : Run **`sql/09_guest_reservations.sql`** après le script 08

Ne pas réutiliser les anciens scripts (`id text`, colonne `title`, `start_date`). Ils sont supprimés.

## 2. Auth

Authentication → Providers → Email :

- activer **Confirm email** (obligatoire pour le code OTP à l’inscription)
- configurer **Custom SMTP** (Resend) : host `smtp.resend.com`, port `465`, user `resend`, mot de passe = clé API Resend
- expéditeur : une adresse du domaine vérifié (`contact@luxus-auto.fr` ou `noreply@luxus-auto.fr`)
- coller le template **`supabase/email-templates/confirm-signup.html`** dans Authentication → Email Templates → Confirm signup (doit contenir `{{ .Token }}`)

Site URL : `https://www.luxus-auto.fr` · Redirect URLs : `https://www.luxus-auto.fr/**`

Sans SMTP custom, Supabase n’envoie que ~4 e-mails/heure et ils arrivent souvent en spam ou pas du tout.

### Envoi des codes OTP via Resend (recommandé)

L’app appelle l’Edge Function **`resend-signup-code`** après chaque inscription. Elle génère le code OTP Supabase et l’envoie **directement via l’API Resend** (sans passer par le SMTP Supabase).

**Une seule fois**, depuis le dossier du projet (CLI Supabase installée et connectée) :

```bash
supabase link --project-ref kawiwwhtbmbpmqcbolyr

supabase secrets set \
  RESEND_API_KEY=re_xxxxxxxx \
  RESEND_FROM="LuxusAuto <contact@luxus-auto.fr>" \
  SITE_URL=https://www.luxus-auto.fr

supabase functions deploy resend-signup-code
```

Vérifier dans **Resend → Logs** qu’un e-mail part bien lors d’une inscription test.

Variables automatiques côté Supabase : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

Se connecter une fois via `/admin/login`, puis :

```sql
update public.profiles
set role = 'admin'
where lower(email) = lower('votre-admin@email.com');
```

Les comptes Auth (Authentication) ne sont pas effacés par le reset. Pour une base vraiment vide, supprimez aussi les users dans Authentication.

## 3. Vérifier

Catalogue public chargé depuis `vehicles`. Réservation client → `/admin/reservations` + notification.
