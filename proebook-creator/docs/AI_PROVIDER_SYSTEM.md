# AI Provider Management System

Complete AI provider selection and API key management system for ProEbook Creator.

## Overview

This system allows users to choose between different AI providers (OpenAI, Claude, Gemini) with all their model versions, manage API keys securely, and humanize content with advanced AI tools.

## Features

### AI Provider Integration
- **OpenAI Models**: GPT-4o, GPT-4o-mini, GPT-4-turbo, GPT-4, GPT-3.5-turbo, DALL-E-3, DALL-E-2, Whisper, TTS, Embeddings
- **Claude Models**: Claude 3.5 Sonnet, Claude 3 Opus/Sonnet/Haiku, Claude 2.1/2.0, Claude Instant
- **Gemini Models**: Gemini 1.5 Pro/Flash, Gemini 1.0 Pro, Gemini Pro Vision

### Content Humanization
- Multiple tone options (Formal, Casual, Academic, Creative, Business)
- Humanization modes (Light, Balanced, Heavy)
- Before/after analysis with statistics
- Batch processing support

### API Key Management
- Encrypted storage for all provider API keys
- Real-time validation for each provider
- Connection testing
- Status indicators (Connected, Invalid, Testing)

### Usage Tracking & Analytics
- Track API usage per provider
- Cost estimation based on model pricing
- Usage statistics dashboard
- Request history and analytics

## Architecture

### Backend (Supabase)

#### Database Tables
1. `ai_providers` - Provider configurations (OpenAI, Claude, Gemini)
2. `ai_models` - Model details and pricing (24 models total)
3. `user_api_keys` - Encrypted API key storage
4. `user_ai_preferences` - User's selected provider/model preferences
5. `ai_usage_logs` - API usage tracking and analytics
6. `humanization_templates` - Pre-defined humanization templates

#### Edge Functions
1. `validate-api-key` - Real-time API key validation for each provider
2. `ai-proxy` - Unified interface for all AI providers
3. `content-humanization` - Content humanization processing
4. `usage-tracking` - Log and analyze API usage

### Frontend (React + TypeScript)

#### Components
1. **AIProviderSettings** - Provider/model selection and API key management
2. **ContentHumanizationPanel** - Content humanization interface
3. **UsageDashboard** - Usage statistics and cost tracking
4. **APIKeyManager** - Secure API key input and validation
5. **ModelSelector** - Dynamic model selection based on provider

## Installation & Deployment

### Prerequisites
- Node.js 18+ and pnpm
- Supabase project (free tier works for testing)
- API keys for desired providers (OpenAI/Claude/Gemini)

### Step 1: Database Setup

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create a new project (free tier available)
   - Note your project URL and anon key

2. **Apply Database Migration**
   ```bash
   cd supabase
   # Copy the migration file to your Supabase project
   # Or use Supabase CLI:
   supabase db push
   ```

   Alternatively, run the SQL directly in Supabase SQL Editor:
   - Open Supabase Dashboard > SQL Editor
   - Copy content from `supabase/migrations/create_ai_providers_system.sql`
   - Execute the SQL

3. **Verify Tables Created**
   - Check Supabase Dashboard > Table Editor
   - Should see: ai_providers, ai_models, user_api_keys, user_ai_preferences, ai_usage_logs, humanization_templates
   - Verify seed data: 3 providers, 24 models, 5 humanization templates

### Step 2: Deploy Edge Functions

1. **Install Supabase CLI**
   ```bash
   npm install -g supabase
   ```

2. **Link to Your Project**
   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   ```

3. **Deploy Edge Functions**
   ```bash
   # Deploy all functions
   supabase functions deploy validate-api-key
   supabase functions deploy ai-proxy
   supabase functions deploy content-humanization
   supabase functions deploy usage-tracking
   ```

4. **Set Environment Variables** (if needed)
   ```bash
   # Each edge function automatically has access to:
   # - SUPABASE_URL
   # - SUPABASE_SERVICE_ROLE_KEY
   # - SUPABASE_ANON_KEY
   ```

### Step 3: Frontend Configuration

1. **Update Supabase Credentials**
   
   Edit `src/lib/supabase.ts`:
   ```typescript
   const supabaseUrl = "YOUR_SUPABASE_URL";
   const supabaseAnonKey = "YOUR_SUPABASE_ANON_KEY";
   ```

2. **Install Dependencies**
   ```bash
   cd /workspace/proebook-creator
   pnpm install
   ```

3. **Build Application**
   ```bash
   pnpm build
   ```

4. **Test Locally** (optional)
   ```bash
   pnpm dev
   ```

5. **Deploy to Production**
   ```bash
   # Build is already in dist/
   # Deploy dist/ to your hosting platform (Vercel, Netlify, etc.)
   ```

### Step 4: Configure AI Providers

1. **Get API Keys**
   - OpenAI: https://platform.openai.com/api-keys
   - Claude: https://console.anthropic.com/
   - Gemini: https://makersuite.google.com/app/apikey

2. **Add Keys in Application**
   - Navigate to Design Preview > AI Provider Settings
   - Select provider (OpenAI, Claude, or Gemini)
   - Enter API key
   - Click "Test Connection" to validate
   - Save configuration

## Usage

### Basic AI Generation

```typescript
// Using AI Proxy
const response = await supabase.functions.invoke('ai-proxy', {
  body: {
    provider: 'openai',
    model: 'gpt-4o',
    messages: [
      { role: 'user', content: 'Generate an eBook outline about AI' }
    ],
    apiKey: userApiKey,
    temperature: 0.7,
    maxTokens: 2000
  }
});

if (response.data) {
  console.log('AI Response:', response.data.content);
  console.log('Usage:', response.data.usage);
}
```

### Content Humanization

```typescript
// Humanize AI-generated content
const response = await supabase.functions.invoke('content-humanization', {
  body: {
    content: 'Your AI-generated text here',
    tone: 'casual', // formal, casual, academic, creative, business
    humanizationMode: 'balanced', // light, balanced, heavy
    provider: 'openai',
    model: 'gpt-4o',
    apiKey: userApiKey
  }
});

if (response.data) {
  console.log('Original:', response.data.original);
  console.log('Humanized:', response.data.humanized);
  console.log('Changes:', response.data.changes);
}
```

### API Key Validation

```typescript
// Validate API key
const response = await supabase.functions.invoke('validate-api-key', {
  body: {
    provider: 'openai',
    apiKey: 'sk-...',
    modelId: 'gpt-4o' // optional, tests specific model access
  }
});

if (response.data.isValid) {
  console.log('API key is valid!');
  console.log('Model info:', response.data.modelInfo);
} else {
  console.log('Validation failed:', response.data.error);
}
```

### Usage Tracking

```typescript
// Log API usage
await supabase.functions.invoke('usage-tracking', {
  method: 'POST',
  body: {
    userId: 'user-uuid',
    providerId: 'provider-uuid',
    modelId: 'model-uuid',
    requestType: 'generation',
    inputTokens: 150,
    outputTokens: 800,
    latencyMs: 2500,
    status: 'success'
  }
});

// Get usage statistics
const response = await supabase.functions.invoke('usage-tracking', {
  method: 'GET',
  body: {
    userId: 'user-uuid',
    timeRange: '30d' // 7d, 30d, 90d, all
  }
});

console.log('Total requests:', response.data.total_requests);
console.log('Total cost:', response.data.statistics.total_cost);
console.log('Success rate:', response.data.statistics.success_rate);
```

## Security

### API Key Encryption
- All API keys are encrypted before storage
- Never exposed in client-side code
- Edge functions handle all external API calls
- Keys validated before storage

### Row Level Security (RLS)
- All tables have RLS enabled
- Users can only access their own data
- Edge functions use service_role for admin operations
- Public read access for provider/model information

### Best Practices
1. Never commit API keys to version control
2. Use environment variables for sensitive data
3. Rotate API keys periodically
4. Monitor usage for anomalies
5. Set spending limits on provider accounts

## Cost Management

### Pricing Overview (per 1K tokens)

**OpenAI:**
- GPT-4o: $0.005 input / $0.015 output
- GPT-4o-mini: $0.00015 input / $0.0006 output
- GPT-3.5-turbo: $0.0005 input / $0.0015 output

**Claude:**
- Claude 3.5 Sonnet: $0.003 input / $0.015 output
- Claude 3 Haiku: $0.00025 input / $0.00125 output

**Gemini:**
- Gemini 1.5 Pro: $0.00125 input / $0.005 output
- Gemini 1.5 Flash: $0.000075 input / $0.0003 output

### Cost Optimization
1. Use mini/haiku/flash models for simple tasks
2. Monitor usage dashboard regularly
3. Set max_tokens appropriately
4. Cache frequently used responses
5. Implement rate limiting

## Testing

### Manual Testing

1. **Test API Key Validation**
   - Add an invalid key → Should show error
   - Add a valid key → Should show success
   - Test each provider (OpenAI, Claude, Gemini)

2. **Test AI Generation**
   - Generate eBook content with each provider
   - Verify output quality
   - Check usage logging

3. **Test Humanization**
   - Humanize sample AI text
   - Try different tones and modes
   - Verify before/after analysis

4. **Test Usage Dashboard**
   - View usage statistics
   - Filter by time range
   - Verify cost calculations

### Automated Testing (Optional)

```bash
# Test edge functions
supabase functions serve
# Then use curl or Postman to test endpoints
```

## Troubleshooting

### Common Issues

**1. Edge Function Returns 500**
- Check Supabase logs for error details
- Verify RLS policies allow both 'anon' and 'service_role'
- Ensure API keys are correct

**2. API Key Validation Fails**
- Verify API key format is correct
- Check provider account has sufficient credits
- Ensure model access is enabled on provider account

**3. Database Connection Issues**
- Verify Supabase URL and anon key are correct
- Check network connectivity
- Review RLS policies

**4. High Costs**
- Review usage dashboard
- Switch to cheaper models (mini, haiku, flash)
- Implement caching
- Set stricter token limits

## Development

### Project Structure
```
proebook-creator/
├── supabase/
│   ├── migrations/
│   │   └── create_ai_providers_system.sql
│   └── functions/
│       ├── validate-api-key/
│       ├── ai-proxy/
│       ├── content-humanization/
│       └── usage-tracking/
├── src/
│   ├── components/
│   │   ├── ai-provider/
│   │   │   ├── AIProviderSettings.tsx
│   │   │   ├── ContentHumanizationPanel.tsx
│   │   │   ├── UsageDashboard.tsx
│   │   │   ├── APIKeyManager.tsx
│   │   │   └── ModelSelector.tsx
│   │   └── tabs/
│   │       └── AdvancedDesignEditor.tsx
│   ├── lib/
│   │   ├── aiProviderService.ts
│   │   └── supabase.ts
│   └── types/
│       └── aiProvider.ts
└── docs/
    ├── AI_PROVIDER_SYSTEM.md
    └── DEPLOYMENT_GUIDE.md
```

### Adding New Providers

1. **Add Provider to Database**
   ```sql
   INSERT INTO ai_providers (provider_name, display_name, api_base_url, ...)
   VALUES ('new_provider', 'New Provider', 'https://api.newprovider.com', ...);
   ```

2. **Add Models**
   ```sql
   INSERT INTO ai_models (provider_id, model_id, display_name, ...)
   VALUES (provider_uuid, 'model-name', 'Model Name', ...);
   ```

3. **Update Edge Functions**
   - Add validation logic to `validate-api-key`
   - Add API call logic to `ai-proxy`
   - Add humanization logic to `content-humanization`

4. **Update Frontend**
   - Add provider icon/branding
   - Update service layer
   - Test integration

## Support

For issues, questions, or feature requests:
1. Check this documentation
2. Review Supabase logs
3. Test with Supabase SQL Editor
4. Verify API keys are valid

## License

This AI Provider Management System is part of ProEbook Creator.

## Changelog

### v1.0.0 (2025-11-06)
- Initial release
- Support for OpenAI, Claude, and Gemini
- 24 AI models across 3 providers
- Content humanization with 5 tone options
- Comprehensive usage tracking and analytics
- Self-deployment ready package
