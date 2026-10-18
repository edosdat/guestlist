-- Données de démonstration (BRIEF.md §7). À remplacer par les vrais contenus via /admin.
-- Ajoute ton email dans la liste blanche admin :
insert into public.admins (email) values ('edosdat@gmail.com') on conflict do nothing;

insert into public.members (name, instrument, bio, position) values
  ('Membre 1', 'Basse',    'Une phrase sur le bassiste.', 1),
  ('Membre 2', 'Batterie', 'Une phrase sur le batteur.', 2),
  ('Membre 3', 'Saxophone','Une phrase sur le saxophoniste.', 3);

insert into public.site_content (key, value) values
  ('hero_tagline', 'Un trio funk, et une place à table pour toi.'),
  ('about', 'The Guest List, c''est un noyau basse-batterie-sax et des invités qui changent à chaque date.')
on conflict (key) do nothing;

with s as (
  insert into public.songs (slug, title, artist_original, style, key, tempo, feel, notes, youtube_id, published) values
    ('demo-afro-groove', 'Afro Groove (démo)', 'Composition', 'Afro-funk', 'Dm', 104, 'Straight 16ths', 'Thème à l''unisson basse/sax.', 'dQw4w9WgXcQ', true),
    ('demo-soul-jazz',   'Soul Jazz (démo)',   'Composition', 'Soul jazz', 'F',  92,  'Swing léger',    'Grille de solo ouverte.',      'dQw4w9WgXcQ', true),
    ('demo-c-est-la-vie','C''est la vie (démo)','Composition', 'Funk absurde','G', 110, 'Funk',           'Morceau signature.',            'dQw4w9WgXcQ', true)
  returning id, slug
)
insert into public.song_sections (song_id, label, start_seconds, bars, position)
select s.id, x.label, x.t, x.bars, x.pos
from s, (values ('Intro', 0, 8, 1), ('Thème A', 15, 16, 2), ('Solos', 45, 32, 3), ('Thème A', 95, 16, 4), ('Outro', 125, 8, 5)) as x(label, t, bars, pos);

insert into public.gigs (date, venue, city, description, is_solidarity, seeking_guests) values
  (now() + interval '20 days', 'Bar démo', 'Toulouse', 'Date de démonstration.', false, true),
  (now() + interval '45 days', 'Salle démo', 'Toulouse', 'Date solidaire : cachet reversé aux invités.', true, true),
  (now() - interval '30 days', 'Club démo', 'Toulouse', 'Date passée.', false, false);
