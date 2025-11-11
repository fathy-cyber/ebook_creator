// AI Provider Management System - API Key Validation Edge Function
// File: supabase/functions/validate-api-key/index.ts
// Purpose: Validate API keys for OpenAI, Claude, and Gemini providers

Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { provider, apiKey, modelId } = await req.json();

    if (!provider || !apiKey) {
      throw new Error('Provider and API key are required');
    }

    let validationResult = { isValid: false, error: '', modelInfo: null };

    // Validate based on provider
    switch (provider.toLowerCase()) {
      case 'openai':
        validationResult = await validateOpenAI(apiKey, modelId);
        break;
      case 'claude':
        validationResult = await validateClaude(apiKey, modelId);
        break;
      case 'gemini':
        validationResult = await validateGemini(apiKey, modelId);
        break;
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }

    return new Response(JSON.stringify({ data: validationResult }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('API key validation error:', error);
    return new Response(JSON.stringify({
      error: {
        code: 'VALIDATION_FAILED',
        message: error.message
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// OpenAI API Key Validation
async function validateOpenAI(apiKey: string, modelId?: string) {
  try {
    const testModel = modelId || 'gpt-3.5-turbo';
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: testModel,
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 5
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        isValid: true,
        error: '',
        modelInfo: {
          model: data.model,
          usage: data.usage
        }
      };
    } else if (response.status === 401) {
      return { isValid: false, error: 'Invalid API key', modelInfo: null };
    } else if (response.status === 404) {
      return { isValid: true, error: 'API key valid but model not accessible', modelInfo: null };
    } else {
      const errorData = await response.json();
      return { isValid: false, error: errorData.error?.message || 'Validation failed', modelInfo: null };
    }
  } catch (error) {
    return { isValid: false, error: error.message, modelInfo: null };
  }
}

// Claude API Key Validation
async function validateClaude(apiKey: string, modelId?: string) {
  try {
    const testModel = modelId || 'claude-3-haiku-20240307';
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: testModel,
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 10
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        isValid: true,
        error: '',
        modelInfo: {
          model: data.model,
          usage: data.usage
        }
      };
    } else if (response.status === 401 || response.status === 403) {
      return { isValid: false, error: 'Invalid API key', modelInfo: null };
    } else {
      const errorData = await response.json();
      return { isValid: false, error: errorData.error?.message || 'Validation failed', modelInfo: null };
    }
  } catch (error) {
    return { isValid: false, error: error.message, modelInfo: null };
  }
}

// Gemini API Key Validation
async function validateGemini(apiKey: string, modelId?: string) {
  try {
    const testModel = modelId || 'gemini-pro';
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${testModel}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: 'test' }]
          }]
        })
      }
    );

    if (response.ok) {
      const data = await response.json();
      return {
        isValid: true,
        error: '',
        modelInfo: {
          model: testModel,
          candidates: data.candidates?.length || 0
        }
      };
    } else if (response.status === 400) {
      const errorData = await response.json();
      if (errorData.error?.message?.includes('API_KEY_INVALID')) {
        return { isValid: false, error: 'Invalid API key', modelInfo: null };
      }
      return { isValid: false, error: errorData.error?.message || 'Validation failed', modelInfo: null };
    } else {
      return { isValid: false, error: 'API key validation failed', modelInfo: null };
    }
  } catch (error) {
    return { isValid: false, error: error.message, modelInfo: null };
  }
}
