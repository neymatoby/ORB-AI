-- SiteIntel AI — Supabase Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users (extended profile, auth.users is managed by Supabase)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'management', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    'management'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Sites
CREATE TABLE public.sites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  manager TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'delayed', 'completed', 'on-hold')),
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pre-seed the 4 sites
INSERT INTO public.sites (name, location, manager, status, progress_percent) VALUES
  ('Lagos Food Systems (LHP)', 'Lagos, Ajegunle-Ikorodu Road', 'Adebayo Olu', 'active', 68),
  ('MLM Abijo', 'Abijo GRA, Lekki-Epe Expressway', 'Tunde Kamara', 'active', 45),
  ('MLM Opebi', 'Opebi, Ikeja', 'Chidi Nwachukwu', 'delayed', 32),
  ('Igbodu Cattle Feedlot (ICF)', 'Igbodu, Epe, Lagos', 'Emeka Dike', 'active', 55);

-- Uploads
CREATE TABLE public.uploads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  site_id UUID REFERENCES public.sites(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  file_type TEXT NOT NULL DEFAULT 'image' CHECK (file_type IN ('image', 'pdf', 'video')),
  source_type TEXT NOT NULL DEFAULT 'drone' CHECK (source_type IN ('drone', 'photo', 'report', 'cctv')),
  captured_at TIMESTAMPTZ DEFAULT NOW(),
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  uploaded_by UUID REFERENCES auth.users(id),
  notes TEXT
);

-- Chat history
CREATE TABLE public.chats (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports
CREATE TABLE public.reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  report_type TEXT NOT NULL DEFAULT 'weekly' CHECK (report_type IN ('weekly', 'monthly', 'incident')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Policies: authenticated users can read everything
CREATE POLICY "Authenticated read sites" ON public.sites FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated read uploads" ON public.uploads FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated read reports" ON public.reports FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Own profile" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Own chats" ON public.chats FOR ALL USING (auth.uid() = user_id);

-- Admins can insert/update sites
CREATE POLICY "Authenticated insert uploads" ON public.uploads FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated insert reports" ON public.reports FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Storage: Create a bucket called 'site-uploads' in Supabase dashboard
-- Then run:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('site-uploads', 'site-uploads', true);
