// AI Provider Management System - AI Proxy Edge Function
// File: supabase/functions/ai-proxy/index.ts
// Purpose: Unified interface for all AI providers (OpenAI, Claude, Gemini)

Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { provider, model, messages, apiKey, temperature, maxTokens } = await req.json();

    if (!provider || !model || !messages || !apiKey) {
      throw new Error('Provider, model, messages, and API key are required');
    }

    let response;
    const startTime = Date.now();

    switch (provider.toLowerCase()) {
      case 'openai':
        response = await callOpenAI(model, messages, apiKey, temperature, maxTokens);
        break;
      case 'claude':
        response = await callClaude(model, messages, apiKey, temperature, maxTokens);
        break;
      case 'gemini':
        response = await callGemini(model, messages, apiKey, temperature, maxTokens);
        break;
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }

    const latency = Date.now() - startTime;

    return new Response(JSON.stringify({
      data: {
        ...response,
        latency_ms: latency
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('AI proxy error:', error);
    return new Response(JSON.stringify({
      error: {
        code: 'AI_REQUEST_FAILED',
        message: error.message
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// OpenAI API Call
async function callOpenAI(model: string, messages: any[], apiKey: string, temperature = 0.7, maxTokens = 2000) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'OpenAI API request failed');
  }

  const data = await response.json();
  
  return {
    provider: 'openai',
    model: data.model,
    content: data.choices[0].message.content,
    usage: {
      input_tokens: data.usage.prompt_tokens,
      output_tokens: data.usage.completion_tokens,
      total_tokens: data.usage.total_tokens
    }
  };
}

// Claude API Call
async function callClaude(model: string, messages: any[], apiKey: string, temperature = 0.7, maxTokens = 2000) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Claude API request failed');
  }

  const data = await response.json();
  
  return {
    provider: 'claude',
    model: data.model,
    content: data.content[0].text,
    usage: {
      input_tokens: data.usage.input_tokens,
      output_tokens: data.usage.output_tokens,
      total_tokens: data.usage.input_tokens + data.usage.output_tokens
    }
  };
}

// Gemini API Call
async function callGemini(model: string, messages: any[], apiKey: string, temperature = 0.7, maxTokens = 2000) {
  const contents = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens
        }
      })
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Gemini API request failed');
  }

  const data = await response.json();
  
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const tokenCount = data.usageMetadata || { promptTokenCount: 0, candidatesTokenCount: 0 };

  return {
    provider: 'gemini',
    model: model,
    content: content,
    usage: {
      input_tokens: tokenCount.promptTokenCount || 0,
      output_tokens: tokenCount.candidatesTokenCount || 0,
      total_tokens: (tokenCount.promptTokenCount || 0) + (tokenCount.candidatesTokenCount || 0)
    }
  };
}
