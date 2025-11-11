-- Migration: create_initial_schema
-- Created at: 1762195023

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  project_name TEXT NOT NULL,
  topic TEXT NOT NULL,
  tone TEXT NOT NULL,
  target_audience TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'English',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- eBooks table
CREATE TABLE IF NOT EXISTS ebooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL,
  title TEXT,
  subtitle TEXT,
  description TEXT,
  author_bio TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  chapters JSONB DEFAULT '[]'::jsonb,
  outline JSONB DEFAULT '[]'::jsonb,
  cover_prompt TEXT,
  promotional_content TEXT,
  word_count INTEGER DEFAULT 0,
  chapter_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generation progress table
CREATE TABLE IF NOT EXISTS generation_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL,
  stage TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE ebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE generation_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for projects
CREATE POLICY "Users can view own projects" ON projects
  FOR SELECT USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can insert own projects" ON projects
  FOR INSERT WITH CHECK (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can update own projects" ON projects
  FOR UPDATE USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can delete own projects" ON projects
  FOR DELETE USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- RLS Policies for ebooks
CREATE POLICY "Users can view ebooks" ON ebooks
  FOR SELECT USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can insert ebooks" ON ebooks
  FOR INSERT WITH CHECK (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can update ebooks" ON ebooks
  FOR UPDATE USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can delete ebooks" ON ebooks
  FOR DELETE USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- RLS Policies for generation_progress
CREATE POLICY "Users can view progress" ON generation_progress
  FOR SELECT USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can insert progress" ON generation_progress
  FOR INSERT WITH CHECK (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Users can update progress" ON generation_progress
  FOR UPDATE USING (auth.role() IN ('anon', 'authenticated', 'service_role'));
;