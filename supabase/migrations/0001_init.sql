-- The Guest List — schéma initial
-- Tables, sécurité (RLS) et stockage, conformes à BRIEF.md §5

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- Admins (liste blanche) et fonction de contrôle
-- ---------------------------------------------------------------
create table public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ---------------------------------------------------------------
-- Contenu
-- ---------------------------------------------------------------
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  artist_original text,
  style text,
  key text,
  tempo int,
  feel text,
  notes text,
  youtube_id text,
  cover_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.song_sections (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs(id) on delete cascade,
  label text not null,
  start_seconds numeric not null default 0,
  bars int,
  position int not null default 0
);
create index on public.song_sections (song_id, position);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs(id) on delete cascade,
  instrument_label text not null,
  transposition text not null check (transposition in ('C', 'Bb', 'Eb', 'F_clef')),
  file_path text not null
);
create index on public.scores (song_id);

create table public.gigs (
  id uuid primary key default gen_random_uuid(),
  date timestamptz not null,
  venue text not null,
  city text,
  description text,
  is_solidarity boolean not null default false,
  seeking_guests boolean not null default false,
  published boolean not null default true
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  instrument text not null,
  bio text,
  photo_url text,
  position int not null default 0
);

create table public.site_content (
  key text primary key,
  value text not null
);

-- ---------------------------------------------------------------
-- Formulaires publics
-- ---------------------------------------------------------------
create table public.guest_applications (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid references public.gigs(id) on delete set null,
  name text not null,
  instrument text not null,
  email text not null,
  video_url text,
  message text,
  status text not null default 'nouveau' check (status in ('nouveau', 'traité')),
  created_at timestamptz not null default now()
);

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organization text,
  city text,
  wished_date date,
  email text not null,
  phone text,
  message text,
  status text not null default 'nouveau' check (status in ('nouveau', 'traité')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------
alter table public.admins             enable row level security;
alter table public.songs              enable row level security;
alter table public.song_sections      enable row level security;
alter table public.scores             enable row level security;
alter table public.gigs               enable row level security;
alter table public.members            enable row level security;
alter table public.site_content       enable row level security;
alter table public.guest_applications enable row level security;
alter table public.booking_requests   enable row level security;

-- Lecture publique du contenu publié
create policy "songs: lecture publique" on public.songs
  for select using (published or public.is_admin());
create policy "sections: lecture publique" on public.song_sections
  for select using (exists (select 1 from public.songs s where s.id = song_id and (s.published or public.is_admin())));
create policy "scores: lecture publique" on public.scores
  for select using (exists (select 1 from public.songs s where s.id = song_id and (s.published or public.is_admin())));
create policy "gigs: lecture publique" on public.gigs
  for select using (published or public.is_admin());
create policy "members: lecture publique" on public.members
  for select using (true);
create policy "site_content: lecture publique" on public.site_content
  for select using (true);

-- Insertions publiques des formulaires
create policy "candidatures: insertion publique" on public.guest_applications
  for insert with check (true);
create policy "booking: insertion publique" on public.booking_requests
  for insert with check (true);

-- Tout le reste : admins uniquement
create policy "admins: gestion" on public.admins             for all using (public.is_admin()) with check (public.is_admin());
create policy "songs: admin"    on public.songs              for all using (public.is_admin()) with check (public.is_admin());
create policy "sections: admin" on public.song_sections      for all using (public.is_admin()) with check (public.is_admin());
create policy "scores: admin"   on public.scores             for all using (public.is_admin()) with check (public.is_admin());
create policy "gigs: admin"     on public.gigs               for all using (public.is_admin()) with check (public.is_admin());
create policy "members: admin"  on public.members            for all using (public.is_admin()) with check (public.is_admin());
create policy "content: admin"  on public.site_content       for all using (public.is_admin()) with check (public.is_admin());
create policy "candidatures: admin" on public.guest_applications for all using (public.is_admin()) with check (public.is_admin());
create policy "booking: admin"  on public.booking_requests   for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------
-- Storage : partitions (lecture publique, écriture admin)
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('scores', 'scores', true), ('media', 'media', true)
on conflict (id) do nothing;

create policy "storage: écriture admin" on storage.objects
  for all to authenticated
  using (bucket_id in ('scores', 'media') and public.is_admin())
  with check (bucket_id in ('scores', 'media') and public.is_admin());
