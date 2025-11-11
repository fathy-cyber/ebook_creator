-- Migration: initialize_proebook_database
-- Created at: 1762196758

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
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
  alternative_titles JSONB DEFAULT '[]'::jsonb,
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

-- RLS Policies for projects (allow both anon and service_role)
DROP POLICY IF EXISTS "Allow all operations on projects" ON projects;
CREATE POLICY "Allow all operations on projects" ON projects
  FOR ALL USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- RLS Policies for ebooks (allow both anon and service_role)
DROP POLICY IF EXISTS "Allow all operations on ebooks" ON ebooks;
CREATE POLICY "Allow all operations on ebooks" ON ebooks
  FOR ALL USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- RLS Policies for generation_progress (allow both anon and service_role)
DROP POLICY IF EXISTS "Allow all operations on progress" ON generation_progress;
CREATE POLICY "Allow all operations on progress" ON generation_progress
  FOR ALL USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ebooks_project_id ON ebooks(project_id);
CREATE INDEX IF NOT EXISTS idx_progress_project_id ON generation_progress(project_id);
;