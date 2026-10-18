// Types de la base Supabase (générés depuis le schéma puis condensés).
// À regénérer après une migration qui change des colonnes (connecteur Supabase ou `supabase gen types`).

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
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
      song_sections: Table<SongSection, "song_id" | "label">;
      scores: Table<Score, "song_id" | "instrument_label" | "transposition" | "file_path">;
      gigs: Table<Gig, "date" | "venue">;
      members: Table<Member, "name" | "instrument">;
      site_content: Table<SiteContent, "key" | "value">;
      guest_applications: Table<GuestApplication, "name" | "instrument" | "email">;
      booking_requests: Table<BookingRequest, "name" | "email">;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
