// Types de la base Supabase (générés depuis le schéma puis condensés).
// À regénérer après une migration qui change des colonnes (connecteur Supabase ou `supabase gen types`).

type Relation = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type Table<Row, Required extends keyof Row, Rel extends Relation[] = []> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: Rel;
};

type ToSong<Name extends string> = {
  foreignKeyName: Name;
  columns: ["song_id"];
  isOneToOne: false;
  referencedRelation: "songs";
  referencedColumns: ["id"];
};

export type Status = "nouveau" | "traité";
export type Transposition = "C" | "Bb" | "Eb" | "F_clef";

export type Admin = { email: string };

export type Song = {
  id: string;
  slug: string;
  title: string;
  artist_original: string | null;
  style: string | null;
  key: string | null;
  tempo: number | null;
  feel: string | null;
  notes: string | null;
  youtube_id: string | null;
  cover_url: string | null;
  published: boolean;
  created_at: string;
};

export type SongSection = {
  id: string;
  song_id: string;
  label: string;
  start_seconds: number;
  bars: number | null;
  position: number;
};

export type Score = {
  id: string;
  song_id: string;
  instrument_label: string;
  transposition: Transposition;
  file_path: string;
};

export type Gig = {
  id: string;
  date: string;
  venue: string;
  city: string | null;
  description: string | null;
  is_solidarity: boolean;
  seeking_guests: boolean;
  published: boolean;
};

export type Member = {
  id: string;
  name: string;
  instrument: string;
  bio: string | null;
  photo_url: string | null;
  position: number;
};

export type SiteContent = { key: string; value: string };

/** Mur des invités */
export type Guest = {
  id: string;
  name: string;
  instrument: string;
  photo_url: string | null;
  played_on: string | null; // « 2026-03-14 »
  venue: string | null;
  note: string | null;
  link: string | null;
  published: boolean;
  created_at: string;
};

export type GuestApplication = {
  id: string;
  gig_id: string | null;
  name: string;
  instrument: string;
  email: string;
  video_url: string | null;
  message: string | null;
  status: Status;
  created_at: string;
};

export type BookingRequest = {
  id: string;
  name: string;
  organization: string | null;
  city: string | null;
  wished_date: string | null;
  email: string;
  phone: string | null;
  message: string | null;
  status: Status;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      admins: Table<Admin, "email">;
      songs: Table<Song, "slug" | "title">;
      song_sections: Table<SongSection, "song_id" | "label", [ToSong<"song_sections_song_id_fkey">]>;
      scores: Table<Score, "song_id" | "instrument_label" | "transposition" | "file_path", [ToSong<"scores_song_id_fkey">]>;
      gigs: Table<Gig, "date" | "venue">;
      members: Table<Member, "name" | "instrument">;
      site_content: Table<SiteContent, "key" | "value">;
      guests: Table<Guest, "name" | "instrument">;
      guest_applications: Table<
        GuestApplication,
        "name" | "instrument" | "email",
        [
          {
            foreignKeyName: "guest_applications_gig_id_fkey";
            columns: ["gig_id"];
            isOneToOne: false;
            referencedRelation: "gigs";
            referencedColumns: ["id"];
          },
        ]
      >;
      booking_requests: Table<BookingRequest, "name" | "email">;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
