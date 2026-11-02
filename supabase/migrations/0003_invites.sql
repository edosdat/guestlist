-- The Guest List — le mur des invités
-- Les musiciens venus jouer avec le trio. Ajoutés au fur et à mesure depuis /admin/invites.

create table if not exists public.guests (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  instrument  text not null check (char_length(instrument) between 1 and 80),
  photo_url   text check (photo_url is null or char_length(photo_url) <= 500),
  played_on   date,
  venue       text check (venue is null or char_length(venue) <= 160),
  note        text check (note is null or char_length(note) <= 280),
  link        text check (link is null or (char_length(link) <= 300 and link ~* '^https?://')),
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

comment on table public.guests is 'Mur des invités : musiciens venus jouer avec le groupe.';
comment on column public.guests.venue is 'Lieu du concert, texte libre (ex. « Le Bijou, Toulouse »).';
comment on column public.guests.note is 'Un mot de l''invité, affiché entre guillemets sur le mur.';

create index if not exists guests_played_on_idx on public.guests (played_on desc nulls last, created_at desc);

alter table public.guests enable row level security;

create policy "invités: lecture publique" on public.guests
  for select to anon, authenticated
  using (published or (select private.is_admin()));

create policy "invités: admin" on public.guests
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
