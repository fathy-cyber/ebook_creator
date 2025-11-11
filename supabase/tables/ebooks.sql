CREATE TABLE ebooks (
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