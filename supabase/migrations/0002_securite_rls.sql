-- The Guest List — 0002 : sécurité et performance des règles d'accès
--
-- 1. is_admin() passe dans un schéma privé, non exposé par l'API REST.
--    L'ancienne public.is_admin() n'est plus utilisée ni exécutable par les visiteurs.
-- 2. Chaque règle vise les bons rôles (anon / authenticated) et évalue is_admin()
--    une seule fois par requête : (select private.is_admin()).
-- 3. Les formulaires publics imposent le statut « nouveau » et des garde-fous de saisie.
-- Écrit sans DROP (alter policy) pour pouvoir être appliqué sans confirmation destructive.

-- ---------------------------------------------------------------
-- Fonction d'admin dans un schéma privé
-- ---------------------------------------------------------------
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------
-- Lecture publique du contenu publié
-- ---------------------------------------------------------------
alter policy "songs: lecture publique" on public.songs to anon, authenticated
  using (published or (select private.is_admin()));
alter policy "sections: lecture publique" on public.song_sections to anon, authenticated
  using (exists (select 1 from public.songs s where s.id = song_id and (s.published or (select private.is_admin()))));
alter policy "scores: lecture publique" on public.scores to anon, authenticated
  using (exists (select 1 from public.songs s where s.id = song_id and (s.published or (select private.is_admin()))));
alter policy "gigs: lecture publique" on public.gigs to anon, authenticated
  using (published or (select private.is_admin()));
alter policy "members: lecture publique" on public.members to anon, authenticated using (true);
alter policy "site_content: lecture publique" on public.site_content to anon, authenticated using (true);

-- ---------------------------------------------------------------
-- Gestion par les admins (connectés uniquement)
-- ---------------------------------------------------------------
alter policy "admins: gestion" on public.admins to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "songs: admin" on public.songs to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "sections: admin" on public.song_sections to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "scores: admin" on public.scores to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "gigs: admin" on public.gigs to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "members: admin" on public.members to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "content: admin" on public.site_content to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "candidatures: admin" on public.guest_applications to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "booking: admin" on public.booking_requests to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------
-- Formulaires : envoi public, statut « nouveau » imposé
-- ---------------------------------------------------------------
alter policy "candidatures: insertion publique" on public.guest_applications to anon, authenticated
  with check (status = 'nouveau');
alter policy "booking: insertion publique" on public.booking_requests to anon, authenticated
  with check (status = 'nouveau');

alter table public.guest_applications
  add constraint guest_applications_name_len check (char_length(name) between 1 and 120),
  add constraint guest_applications_instrument_len check (char_length(instrument) between 1 and 80),
  add constraint guest_applications_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  add constraint guest_applications_video_len check (video_url is null or char_length(video_url) <= 500),
  add constraint guest_applications_message_len check (message is null or char_length(message) <= 4000);

alter table public.booking_requests
  add constraint booking_requests_name_len check (char_length(name) between 1 and 120),
  add constraint booking_requests_org_len check (organization is null or char_length(organization) <= 160),
  add constraint booking_requests_city_len check (city is null or char_length(city) <= 120),
  add constraint booking_requests_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  add constraint booking_requests_phone_len check (phone is null or char_length(phone) <= 40),
  add constraint booking_requests_message_len check (message is null or char_length(message) <= 4000);

create index if not exists guest_applications_gig_id_idx on public.guest_applications (gig_id);
create index if not exists gigs_date_idx on public.gigs (date);

-- ---------------------------------------------------------------
-- Storage : écriture admin, buckets limités aux bons formats
-- ---------------------------------------------------------------
alter policy "storage: écriture admin" on storage.objects to authenticated
  using (bucket_id in ('scores', 'media') and (select private.is_admin()))
  with check (bucket_id in ('scores', 'media') and (select private.is_admin()));

update storage.buckets set allowed_mime_types = array['application/pdf'], file_size_limit = 20971520 where id = 'scores';
update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4'], file_size_limit = 52428800 where id = 'media';

-- ---------------------------------------------------------------
-- L'ancienne fonction publique n'est plus appelable via l'API
-- ---------------------------------------------------------------
revoke execute on function public.is_admin() from public, anon, authenticated;

comment on column public.scores.file_path is
  'Chemin dans le bucket « scores » (ex. afro-groove/bb.pdf). Les données de démo utilisent un chemin du site (/demo/partitions/…).';
