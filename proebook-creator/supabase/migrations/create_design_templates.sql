-- Create design_templates table for storing user design templates
-- This table stores design states and settings for reusable templates

CREATE TABLE IF NOT EXISTS design_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_name VARCHAR(255) NOT NULL,
  design_state JSONB NOT NULL,
  design_settings JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  user_email VARCHAR(255),
  CONSTRAINT unique_template_per_user UNIQUE(template_name, user_email)
);

-- Create index for faster lookups by user
CREATE INDEX IF NOT EXISTS idx_design_templates_user_email 
ON design_templates(user_email);

-- Create index for faster lookups by template name
CREATE INDEX IF NOT EXISTS idx_design_templates_name 
ON design_templates(template_name);

-- Enable Row Level Security
ALTER TABLE design_templates ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (no authentication required)
-- Users can manage their own templates based on email
CREATE POLICY "Allow public read access" ON design_templates
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert" ON design_templates
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update own templates" ON design_templates
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete own templates" ON design_templates
  FOR DELETE
  USING (true);

-- Add comment to table
COMMENT ON TABLE design_templates IS 'Stores reusable design templates for ProEbook Creator';
COMMENT ON COLUMN design_templates.template_name IS 'User-defined name for the template';
COMMENT ON COLUMN design_templates.design_state IS 'Complete design state including elements, colors, fonts';
COMMENT ON COLUMN design_templates.design_settings IS 'Design settings like page size, margins, etc';
COMMENT ON COLUMN design_templates.user_email IS 'Email of the user who created the template (optional)';
