-- The Guest List — données de démonstration (BRIEF.md §7)
-- 3 morceaux fictifs avec structure et partitions factices, 3 dates, 3 membres.
-- Rejouable : remet les données de démo à zéro sans toucher aux vrais contenus.
-- À remplacer par les vrais contenus via /admin.

-- Liste blanche admin
insert into public.admins (email) values ('edosdat@gmail.com') on conflict do nothing;

-- Membres (phrases à compléter depuis /admin)
insert into public.members (name, instrument, bio, position)
select * from (values
  ('Matthieu', 'Basse',     'Une phrase sur le bassiste.',     1),
  ('Pierre',   'Batterie',  'Une phrase sur le batteur.',      2),
  ('Eloi',     'Saxophone', 'Une phrase sur le saxophoniste.', 3)
) as m(name, instrument, bio, position)
where not exists (select 1 from public.members);

-- Textes éditables
insert into public.site_content (key, value) values
  ('hero_tagline', 'Funk afro-jazz de Toulouse. Un trio, et toujours une place pour un invité.'),
  ('about', 'The Guest List est né d''une idée simple : un trio qui joue ensemble depuis longtemps, et qui garde une place libre sur scène à chaque concert.')
on conflict (key) do update set value = excluded.value;

-- Morceaux de démo (la vidéo YouTube est un placeholder)
delete from public.songs where slug like 'demo-%';
insert into public.songs (slug, title, artist_original, style, key, tempo, feel, notes, youtube_id, published) values
  ('demo-afro-groove', 'Afro Groove (démo)', 'Composition', 'Afro-funk', 'Dm', 104, 'Straight 16ths',
   'Thème à l''unisson basse et sax. Sur le thème B, la batterie passe sur les toms. Solos ouverts sur Dm7 : on relance le thème au signe du sax.',
   'dQw4w9WgXcQ', true),
  ('demo-soul-jazz', 'Soul Jazz (démo)', 'Composition', 'Soul jazz', 'F', 92, 'Swing léger',
   'On reste piano sur le thème. Grille de solo : deux tours chacun, puis échanges de quatre mesures avec la batterie.',
   'dQw4w9WgXcQ', true),
  ('demo-c-est-la-vie', 'C''est la vie (démo)', 'Composition', 'Funk absurde', 'G', 110, 'Funk',
   'Le pont est parlé : un texte absurde, dit très sérieusement par l''invité du soir. Ne pas sourire, c''est tout l''enjeu.',
   'dQw4w9WgXcQ', true);

-- Structures (label, début en secondes, mesures, ordre)
insert into public.song_sections (song_id, label, start_seconds, bars, position)
select s.id, x.label, x.t, x.bars, x.pos
from public.songs s
join (values
  ('demo-afro-groove', 'Intro', 0, 8, 1),
  ('demo-afro-groove', 'Thème A', 14, 16, 2),
  ('demo-afro-groove', 'Thème B', 42, 16, 3),
  ('demo-afro-groove', 'Solos', 70, 32, 4),
  ('demo-afro-groove', 'Pont', 140, 8, 5),
  ('demo-afro-groove', 'Thème A', 155, 16, 6),
  ('demo-afro-groove', 'Outro', 190, 8, 7),
  ('demo-soul-jazz', 'Intro', 0, 4, 1),
  ('demo-soul-jazz', 'Thème', 6, 32, 2),
  ('demo-soul-jazz', 'Solos', 50, 64, 3),
  ('demo-soul-jazz', 'Échanges', 130, 32, 4),
  ('demo-soul-jazz', 'Thème', 165, 32, 5),
  ('demo-soul-jazz', 'Coda', 205, 4, 6),
  ('demo-c-est-la-vie', 'Intro', 0, 8, 1),
  ('demo-c-est-la-vie', 'Couplet', 15, 16, 2),
  ('demo-c-est-la-vie', 'Refrain', 45, 8, 3),
  ('demo-c-est-la-vie', 'Couplet', 62, 16, 4),
  ('demo-c-est-la-vie', 'Refrain', 92, 8, 5),
  ('demo-c-est-la-vie', 'Pont parlé', 110, 16, 6),
  ('demo-c-est-la-vie', 'Refrain', 145, 8, 7),
  ('demo-c-est-la-vie', 'Outro', 165, 8, 8)
) as x(slug, label, t, bars, pos) on x.slug = s.slug;

-- Partitions factices : 4 par morceau, servies depuis public/demo/partitions
insert into public.scores (song_id, instrument_label, transposition, file_path)
select s.id, t.label, t.transposition, '/demo/partitions/' || s.slug || '-' || t.code || '.pdf'
from public.songs s
cross join (values
  ('Instruments en ut', 'C', 'c'),
  ('Instruments en si bémol', 'Bb', 'bb'),
  ('Instruments en mi bémol', 'Eb', 'eb'),
  ('Clé de fa', 'F_clef', 'f')
) as t(label, transposition, code)
where s.slug like 'demo-%';

-- Dates de démo (relatives au jour du chargement)
delete from public.gigs where venue in ('Bar démo', 'Salle démo', 'Club démo');
insert into public.gigs (date, venue, city, description, is_solidarity, seeking_guests) values
  (date_trunc('day', now()) + interval '20 days 21 hours', 'Bar démo', 'Toulouse', 'Date de démonstration : on cherche un percussionniste.', false, true),
  (date_trunc('day', now()) + interval '45 days 20 hours 30 minutes', 'Salle démo', 'Toulouse', 'Date solidaire : le cachet est reversé aux invités.', true, true),
  (date_trunc('day', now()) - interval '30 days' + interval '21 hours', 'Club démo', 'Toulouse', 'Date passée.', false, false);
