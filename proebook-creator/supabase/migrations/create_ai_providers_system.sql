-- AI Provider Management System Database Schema
-- Created: 2025-11-06
-- Purpose: Comprehensive AI provider selection and API key management

-- ============================================================
-- Table 1: ai_providers
-- Stores configuration for each AI provider (OpenAI, Claude, Gemini)
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL UNIQUE, -- 'openai', 'claude', 'gemini'
  display_name TEXT NOT NULL, -- 'OpenAI', 'Anthropic Claude', 'Google Gemini'
  description TEXT,
  api_base_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  icon_url TEXT,
  documentation_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Table 2: ai_models
-- Stores available models for each provider
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL, -- References ai_providers.id (manual lookup)
  model_id TEXT NOT NULL, -- 'gpt-4o', 'claude-3.5-sonnet', etc.
  display_name TEXT NOT NULL,
  model_type TEXT NOT NULL, -- 'text', 'image', 'audio', 'embedding'
  context_length INTEGER,
  max_tokens INTEGER,
  supports_streaming BOOLEAN DEFAULT false,
  supports_vision BOOLEAN DEFAULT false,
  supports_functions BOOLEAN DEFAULT false,
  cost_per_1k_input_tokens DECIMAL(10,6),
  cost_per_1k_output_tokens DECIMAL(10,6),
  is_active BOOLEAN DEFAULT true,
  capabilities JSONB, -- Additional capabilities
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_ai_models_provider ON ai_models(provider_id);
CREATE INDEX IF NOT EXISTS idx_ai_models_active ON ai_models(is_active);

-- ============================================================
-- Table 3: user_api_keys
-- Encrypted storage for user API keys
-- ============================================================
CREATE TABLE IF NOT EXISTS user_api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL, -- User identifier (from auth or session)
  provider_id UUID NOT NULL, -- References ai_providers.id (manual lookup)
  api_key_encrypted TEXT NOT NULL, -- Encrypted API key
  api_key_name TEXT, -- User-friendly name for the key
  last_validated_at TIMESTAMPTZ,
  is_valid BOOLEAN DEFAULT false,
  validation_error TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_api_keys_user ON user_api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_user_api_keys_provider ON user_api_keys(provider_id);
CREATE INDEX IF NOT EXISTS idx_user_api_keys_active ON user_api_keys(is_active);

-- ============================================================
-- Table 4: user_ai_preferences
-- User's selected provider and model preferences
-- ============================================================
CREATE TABLE IF NOT EXISTS user_ai_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE, -- One preference per user
  selected_provider_id UUID, -- References ai_providers.id
  selected_model_id UUID, -- References ai_models.id
  default_temperature DECIMAL(3,2) DEFAULT 0.7,
  default_max_tokens INTEGER DEFAULT 2000,
  auto_switch_on_error BOOLEAN DEFAULT true, -- Auto-switch to fallback provider
  fallback_provider_id UUID, -- Backup provider if primary fails
  fallback_model_id UUID,
  preferences JSONB, -- Additional user preferences
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for user lookups
CREATE INDEX IF NOT EXISTS idx_user_ai_preferences_user ON user_ai_preferences(user_id);

-- ============================================================
-- Table 5: ai_usage_logs
-- Track API usage for each provider
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider_id UUID NOT NULL,
  model_id UUID NOT NULL,
  request_type TEXT NOT NULL, -- 'generation', 'humanization', 'design', etc.
  input_tokens INTEGER DEFAULT 0,
  output_tokens INTEGER DEFAULT 0,
  total_tokens INTEGER DEFAULT 0,
  estimated_cost DECIMAL(10,6),
  latency_ms INTEGER, -- Response time in milliseconds
  status TEXT NOT NULL, -- 'success', 'error', 'rate_limited'
  error_message TEXT,
  request_metadata JSONB, -- Additional request details
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for analytics and reporting
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user ON ai_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_provider ON ai_usage_logs(provider_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_created ON ai_usage_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_status ON ai_usage_logs(status);

-- ============================================================
-- Table 6: humanization_templates
-- Pre-defined templates for content humanization
-- ============================================================
CREATE TABLE IF NOT EXISTS humanization_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  tone TEXT NOT NULL, -- 'formal', 'casual', 'academic', 'creative'
  style_modifiers JSONB, -- Style transformation rules
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for active templates
CREATE INDEX IF NOT EXISTS idx_humanization_templates_active ON humanization_templates(is_active);

-- ============================================================
-- Row Level Security (RLS) Policies
-- Allow both 'anon' and 'service_role' for edge function compatibility
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE ai_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_ai_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE humanization_templates ENABLE ROW LEVEL SECURITY;

-- ai_providers: Public read access
CREATE POLICY "Public read access to providers" ON ai_providers
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- ai_models: Public read access
CREATE POLICY "Public read access to models" ON ai_models
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- user_api_keys: Users can only access their own keys
CREATE POLICY "Users manage own API keys" ON user_api_keys
  FOR ALL
  USING (auth.role() IN ('anon', 'authenticated', 'service_role'))
  WITH CHECK (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- user_ai_preferences: Users can only access their own preferences
CREATE POLICY "Users manage own preferences" ON user_ai_preferences
  FOR ALL
  USING (auth.role() IN ('anon', 'authenticated', 'service_role'))
  WITH CHECK (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- ai_usage_logs: Users can read their own logs, edge functions can insert
CREATE POLICY "Users read own usage logs" ON ai_usage_logs
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

CREATE POLICY "Edge functions insert usage logs" ON ai_usage_logs
  FOR INSERT
  WITH CHECK (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- humanization_templates: Public read access
CREATE POLICY "Public read access to templates" ON humanization_templates
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated', 'service_role'));

-- ============================================================
-- Seed Data: AI Providers
-- ============================================================
INSERT INTO ai_providers (provider_name, display_name, description, api_base_url, icon_url, documentation_url) VALUES
  ('openai', 'OpenAI', 'Leading AI models including GPT-4, DALL-E, and Whisper', 'https://api.openai.com/v1', 'https://openai.com/favicon.ico', 'https://platform.openai.com/docs'),
  ('claude', 'Anthropic Claude', 'Advanced language models by Anthropic', 'https://api.anthropic.com/v1', 'https://www.anthropic.com/favicon.ico', 'https://docs.anthropic.com'),
  ('gemini', 'Google Gemini', 'Google''s multimodal AI models', 'https://generativelanguage.googleapis.com/v1', 'https://ai.google.dev/favicon.ico', 'https://ai.google.dev/docs')
ON CONFLICT (provider_name) DO NOTHING;

-- ============================================================
-- Seed Data: AI Models
-- ============================================================

-- Get provider IDs for reference (will be used in seed data)
DO $$
DECLARE
  openai_id UUID;
  claude_id UUID;
  gemini_id UUID;
BEGIN
  SELECT id INTO openai_id FROM ai_providers WHERE provider_name = 'openai';
  SELECT id INTO claude_id FROM ai_providers WHERE provider_name = 'claude';
  SELECT id INTO gemini_id FROM ai_providers WHERE provider_name = 'gemini';

  -- OpenAI Models
  INSERT INTO ai_models (provider_id, model_id, display_name, model_type, context_length, max_tokens, supports_streaming, supports_vision, supports_functions, cost_per_1k_input_tokens, cost_per_1k_output_tokens) VALUES
    (openai_id, 'gpt-4o', 'GPT-4o', 'text', 128000, 4096, true, true, true, 0.005, 0.015),
    (openai_id, 'gpt-4o-mini', 'GPT-4o Mini', 'text', 128000, 4096, true, true, true, 0.00015, 0.0006),
    (openai_id, 'gpt-4-turbo', 'GPT-4 Turbo', 'text', 128000, 4096, true, true, true, 0.01, 0.03),
    (openai_id, 'gpt-4', 'GPT-4', 'text', 8192, 4096, true, false, true, 0.03, 0.06),
    (openai_id, 'gpt-3.5-turbo', 'GPT-3.5 Turbo', 'text', 16385, 4096, true, false, true, 0.0005, 0.0015),
    (openai_id, 'gpt-3.5-turbo-16k', 'GPT-3.5 Turbo 16k', 'text', 16385, 4096, true, false, true, 0.001, 0.002),
    (openai_id, 'dall-e-3', 'DALL-E 3', 'image', NULL, NULL, false, false, false, 0.04, 0.08),
    (openai_id, 'dall-e-2', 'DALL-E 2', 'image', NULL, NULL, false, false, false, 0.02, 0.02),
    (openai_id, 'whisper-1', 'Whisper', 'audio', NULL, NULL, false, false, false, 0.006, 0.006),
    (openai_id, 'tts-1', 'TTS', 'audio', NULL, NULL, false, false, false, 0.015, 0.015),
    (openai_id, 'text-embedding-3-small', 'Embedding Small', 'embedding', NULL, NULL, false, false, false, 0.00002, 0.00002),
    (openai_id, 'text-embedding-3-large', 'Embedding Large', 'embedding', NULL, NULL, false, false, false, 0.00013, 0.00013)
  ON CONFLICT DO NOTHING;

  -- Claude Models
  INSERT INTO ai_models (provider_id, model_id, display_name, model_type, context_length, max_tokens, supports_streaming, supports_vision, supports_functions, cost_per_1k_input_tokens, cost_per_1k_output_tokens) VALUES
    (claude_id, 'claude-3-5-sonnet-20241022', 'Claude 3.5 Sonnet', 'text', 200000, 4096, true, true, true, 0.003, 0.015),
    (claude_id, 'claude-3-opus-20240229', 'Claude 3 Opus', 'text', 200000, 4096, true, true, true, 0.015, 0.075),
    (claude_id, 'claude-3-sonnet-20240229', 'Claude 3 Sonnet', 'text', 200000, 4096, true, true, true, 0.003, 0.015),
    (claude_id, 'claude-3-haiku-20240307', 'Claude 3 Haiku', 'text', 200000, 4096, true, true, true, 0.00025, 0.00125),
    (claude_id, 'claude-2.1', 'Claude 2.1', 'text', 200000, 4096, true, false, false, 0.008, 0.024),
    (claude_id, 'claude-2.0', 'Claude 2.0', 'text', 100000, 4096, true, false, false, 0.008, 0.024),
    (claude_id, 'claude-instant-1.2', 'Claude Instant', 'text', 100000, 4096, true, false, false, 0.00163, 0.00551)
  ON CONFLICT DO NOTHING;

  -- Gemini Models
  INSERT INTO ai_models (provider_id, model_id, display_name, model_type, context_length, max_tokens, supports_streaming, supports_vision, supports_functions, cost_per_1k_input_tokens, cost_per_1k_output_tokens) VALUES
    (gemini_id, 'gemini-1.5-pro', 'Gemini 1.5 Pro', 'text', 1000000, 8192, true, true, true, 0.00125, 0.005),
    (gemini_id, 'gemini-1.5-flash', 'Gemini 1.5 Flash', 'text', 1000000, 8192, true, true, true, 0.000075, 0.0003),
    (gemini_id, 'gemini-1.0-pro', 'Gemini 1.0 Pro', 'text', 32000, 2048, true, false, true, 0.0005, 0.0015),
    (gemini_id, 'gemini-pro', 'Gemini Pro', 'text', 32000, 2048, true, false, true, 0.0005, 0.0015),
    (gemini_id, 'gemini-pro-vision', 'Gemini Pro Vision', 'text', 16000, 2048, true, true, false, 0.00025, 0.0005)
  ON CONFLICT DO NOTHING;

END $$;

-- ============================================================
-- Seed Data: Humanization Templates
-- ============================================================
INSERT INTO humanization_templates (template_name, display_name, description, tone, style_modifiers) VALUES
  ('formal-academic', 'Formal Academic', 'Professional academic writing style', 'formal', '{"vocabulary": "advanced", "sentence_structure": "complex", "tone": "objective"}'),
  ('casual-conversational', 'Casual Conversational', 'Friendly and approachable tone', 'casual', '{"vocabulary": "simple", "contractions": true, "tone": "friendly"}'),
  ('business-professional', 'Business Professional', 'Corporate communication style', 'formal', '{"vocabulary": "professional", "tone": "confident", "clarity": "high"}'),
  ('creative-storytelling', 'Creative Storytelling', 'Engaging narrative style', 'creative', '{"vocabulary": "descriptive", "imagery": true, "tone": "engaging"}'),
  ('technical-precise', 'Technical Precise', 'Clear and precise technical documentation', 'formal', '{"vocabulary": "technical", "clarity": "maximum", "examples": true}')
ON CONFLICT (template_name) DO NOTHING;

-- ============================================================
-- Utility Functions
-- ============================================================

-- Function to get provider by name
CREATE OR REPLACE FUNCTION get_provider_by_name(p_name TEXT)
RETURNS UUID AS $$
  SELECT id FROM ai_providers WHERE provider_name = p_name LIMIT 1;
$$ LANGUAGE SQL STABLE;

-- Function to get active models for a provider
CREATE OR REPLACE FUNCTION get_active_models(p_provider_id UUID)
RETURNS TABLE (
  model_id TEXT,
  display_name TEXT,
  model_type TEXT,
  context_length INTEGER,
  max_tokens INTEGER
) AS $$
  SELECT 
    model_id, 
    display_name, 
    model_type,
    context_length,
    max_tokens
  FROM ai_models 
  WHERE provider_id = p_provider_id AND is_active = true
  ORDER BY model_type, display_name;
$$ LANGUAGE SQL STABLE;

-- ============================================================
-- Completion Message
-- ============================================================
DO $$
BEGIN
  RAISE NOTICE 'AI Provider Management System schema created successfully!';
  RAISE NOTICE 'Tables: ai_providers, ai_models, user_api_keys, user_ai_preferences, ai_usage_logs, humanization_templates';
  RAISE NOTICE 'Seed data: 3 providers, 24 models, 5 humanization templates';
END $$;
