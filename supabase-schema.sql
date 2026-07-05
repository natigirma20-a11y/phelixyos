-- ═══════════════════════════════════════════════════════════════
-- Phelixyos — Supabase Database Schema
-- Run this in the Supabase SQL Editor after creating your project
-- ═══════════════════════════════════════════════════════════════

-- ── Profiles (extends auth.users) ──
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- ── Releases / Tracks ──
CREATE TABLE IF NOT EXISTS releases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT NOT NULL DEFAULT 'Phelixyos',
  cover_url TEXT,
  release_date DATE,
  genre TEXT,
  type TEXT NOT NULL CHECK (type IN ('Album', 'EP', 'Single')),
  description TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE releases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view releases"
  ON releases FOR SELECT USING (true);

CREATE POLICY "Admins can manage releases"
  ON releases FOR ALL USING (auth.role() = 'authenticated');

CREATE TABLE IF NOT EXISTS tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  release_id UUID NOT NULL REFERENCES releases(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  duration TEXT,
  feat TEXT,
  track_number INTEGER NOT NULL DEFAULT 1,
  audio_preview_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tracks"
  ON tracks FOR SELECT USING (true);

CREATE POLICY "Admins can manage tracks"
  ON tracks FOR ALL USING (auth.role() = 'authenticated');

CREATE TABLE IF NOT EXISTS streaming_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  release_id UUID NOT NULL REFERENCES releases(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE streaming_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view streaming links"
  ON streaming_links FOR SELECT USING (true);

CREATE POLICY "Admins can manage streaming links"
  ON streaming_links FOR ALL USING (auth.role() = 'authenticated');

-- ── Events ──
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT,
  venue TEXT,
  city TEXT,
  genre TEXT,
  ticket_status TEXT NOT NULL DEFAULT 'Available' CHECK (ticket_status IN ('Available', 'Limited', 'Sold Out')),
  flyer_url TEXT,
  description TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view events"
  ON events FOR SELECT USING (true);

CREATE POLICY "Admins can manage events"
  ON events FOR ALL USING (auth.role() = 'authenticated');

CREATE TABLE IF NOT EXISTS seat_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  color TEXT,
  seats INTEGER NOT NULL DEFAULT 0,
  available INTEGER NOT NULL DEFAULT 0,
  rows INTEGER NOT NULL DEFAULT 1,
  cols INTEGER NOT NULL DEFAULT 1
);

ALTER TABLE seat_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view seat sections"
  ON seat_sections FOR SELECT USING (true);

CREATE POLICY "Admins can manage seat sections"
  ON seat_sections FOR ALL USING (auth.role() = 'authenticated');

-- ── Gallery Albums ──
CREATE TABLE IF NOT EXISTS albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'Image',
  description TEXT,
  cover_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE albums ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view albums"
  ON albums FOR SELECT USING (true);

CREATE POLICY "Admins can manage albums"
  ON albums FOR ALL USING (auth.role() = 'authenticated');

CREATE TABLE IF NOT EXISTS media_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
  src TEXT NOT NULL,
  title TEXT,
  is_video BOOLEAN NOT NULL DEFAULT false,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view media items"
  ON media_items FOR SELECT USING (true);

CREATE POLICY "Admins can manage media items"
  ON media_items FOR ALL USING (auth.role() = 'authenticated');

-- ── Booking Inquiries ──
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  event_type TEXT NOT NULL,          -- 'dj_booking' | 'ticket_purchase'
  plan_name TEXT,                    -- 'Club Set', 'Festival', 'Private Event'
  event_id TEXT,                     -- which event (for ticket purchases)
  message TEXT,
  payment_method TEXT,
  amount NUMERIC(10,2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  agreed_to_terms BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create inquiries"
  ON inquiries FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view and manage inquiries"
  ON inquiries FOR ALL USING (auth.role() = 'authenticated');

-- ── Subscribers ──
CREATE TABLE IF NOT EXISTS subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  source TEXT DEFAULT 'website',
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe"
  ON subscribers FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view subscribers"
  ON subscribers FOR SELECT USING (auth.role() = 'authenticated');

-- ── Blog Posts ──
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT,
  cover_url TEXT,
  author TEXT DEFAULT 'Phelixyos',
  published BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published posts"
  ON blog_posts FOR SELECT USING (published = true);

CREATE POLICY "Admins can manage blog posts"
  ON blog_posts FOR ALL USING (auth.role() = 'authenticated');

-- ── Testimonials ──
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT,
  content TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  avatar_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view testimonials"
  ON testimonials FOR SELECT USING (true);

CREATE POLICY "Admins can manage testimonials"
  ON testimonials FOR ALL USING (auth.role() = 'authenticated');

-- ── Event RSVPs ──
CREATE TABLE IF NOT EXISTS event_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT NOT NULL,
  event_title TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  guests INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(event_id, email)
);

ALTER TABLE event_rsvps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can RSVP"
  ON event_rsvps FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view RSVPs"
  ON event_rsvps FOR SELECT USING (auth.role() = 'authenticated');

-- ── Newsletter Campaigns ──
CREATE TABLE IF NOT EXISTS newsletter_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  sent_at TIMESTAMPTZ,
  recipient_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage campaigns"
  ON newsletter_campaigns FOR ALL USING (auth.role() = 'authenticated');

-- ── Site Settings ──
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view site settings"
  ON site_settings FOR SELECT USING (true);

CREATE POLICY "Admins can manage site settings"
  ON site_settings FOR ALL USING (auth.role() = 'authenticated');

-- Insert default settings
INSERT INTO site_settings (key, value) VALUES
  ('site_info', '{"siteName":"Phelixyos","tagline":"Ethio-House from Addis Ababa","contactEmail":"hello@Phelixyos.com","primaryColor":"#00E5FF"}'::jsonb),
  ('social_links', '{"links":[{"platform":"Instagram","url":"https://instagram.com/Phelixyos"},{"platform":"YouTube","url":"https://youtube.com/@Phelixyos"},{"platform":"SoundCloud","url":"https://soundcloud.com/Phelixyos"}]}'::jsonb),
  ('legal', '{"privacyPolicyLink":"","termsLink":""}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ── Helper: auto-create profile on signup ──
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', 'admin');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
