// AI Provider Management System - Content Humanization Edge Function
// File: supabase/functions/content-humanization/index.ts
// Purpose: Transform AI-generated content to sound more human-like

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
    const { content, tone, provider, model, apiKey, humanizationMode } = await req.json();

    if (!content) {
      throw new Error('Content is required for humanization');
    }

    if (!provider || !model || !apiKey) {
      throw new Error('Provider, model, and API key are required');
    }

    const mode = humanizationMode || 'balanced';
    const startTime = Date.now();

    const humanizedContent = await humanizeContent(
      content,
      tone || 'casual',
      mode,
      provider,
      model,
      apiKey
    );

    const latency = Date.now() - startTime;

    return new Response(JSON.stringify({
      data: {
        original: content,
        humanized: humanizedContent.text,
        changes: humanizedContent.changes,
        tone: tone || 'casual',
        mode: mode,
        latency_ms: latency,
        usage: humanizedContent.usage
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Content humanization error:', error);
    return new Response(JSON.stringify({
      error: {
        code: 'HUMANIZATION_FAILED',
        message: error.message
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Humanize content using AI
async function humanizeContent(
  content: string,
  tone: string,
  mode: string,
  provider: string,
  model: string,
  apiKey: string
) {
  const systemPrompt = buildHumanizationPrompt(tone, mode);
  
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Please humanize the following text:\n\n${content}` }
  ];

  let response;

  switch (provider.toLowerCase()) {
    case 'openai':
      response = await callOpenAIHumanization(model, messages, apiKey);
      break;
    case 'claude':
      response = await callClaudeHumanization(model, messages, apiKey);
      break;
    case 'gemini':
      response = await callGeminiHumanization(model, messages, apiKey);
      break;
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }

  return {
    text: response.content,
    changes: analyzeChanges(content, response.content),
    usage: response.usage
  };
}

// Build humanization prompt based on tone and mode
function buildHumanizationPrompt(tone: string, mode: string): string {
  const toneInstructions = {
    formal: 'Use professional, academic language. Maintain objectivity and clarity.',
    casual: 'Use conversational, friendly language. Include contractions and natural flow.',
    academic: 'Use scholarly language with advanced vocabulary. Maintain formal structure.',
    creative: 'Use engaging, descriptive language with vivid imagery.',
    business: 'Use professional but accessible language. Be confident and clear.'
  };

  const modeInstructions = {
    light: 'Make minimal changes - focus on natural flow and minor word choices.',
    balanced: 'Make moderate changes - improve readability while maintaining original meaning.',
    heavy: 'Rewrite extensively - transform to sound completely human-written.'
  };

  return `You are a content humanization expert. Your task is to transform AI-generated text to sound more natural and human-written.

TONE: ${toneInstructions[tone] || toneInstructions.casual}

MODE: ${modeInstructions[mode] || modeInstructions.balanced}

GUIDELINES:
1. Vary sentence structure and length
2. Use natural transitions and connectives
3. Add appropriate idioms or colloquialisms (if tone permits)
4. Include occasional hedging language ("generally", "often", "typically")
5. Break up overly complex sentences
6. Add personality and voice
7. Maintain the original meaning and key information
8. Remove overly formal or robotic phrasing

Return ONLY the humanized text without any meta-commentary or explanations.`;
}

// OpenAI Humanization
async function callOpenAIHumanization(model: string, messages: any[], apiKey: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.9,
      max_tokens: 4000
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'OpenAI humanization failed');
  }

  const data = await response.json();
  
  return {
    content: data.choices[0].message.content,
    usage: {
      input_tokens: data.usage.prompt_tokens,
      output_tokens: data.usage.completion_tokens,
      total_tokens: data.usage.total_tokens
    }
  };
}

// Claude Humanization
async function callClaudeHumanization(model: string, messages: any[], apiKey: string) {
  const claudeMessages = messages.filter(m => m.role !== 'system');
  const systemMessage = messages.find(m => m.role === 'system')?.content || '';

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      system: systemMessage,
      messages: claudeMessages,
      temperature: 0.9,
      max_tokens: 4000
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Claude humanization failed');
  }

  const data = await response.json();
  
  return {
    content: data.content[0].text,
    usage: {
      input_tokens: data.usage.input_tokens,
      output_tokens: data.usage.output_tokens,
      total_tokens: data.usage.input_tokens + data.usage.output_tokens
    }
  };
}

// Gemini Humanization
async function callGeminiHumanization(model: string, messages: any[], apiKey: string) {
  const systemMessage = messages.find(m => m.role === 'system')?.content || '';
  const userMessage = messages.find(m => m.role === 'user')?.content || '';

  const contents = [
    {
      role: 'user',
      parts: [{ text: `${systemMessage}\n\n${userMessage}` }]
    }
  ];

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
          temperature: 0.9,
          maxOutputTokens: 4000
        }
      })
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Gemini humanization failed');
  }

  const data = await response.json();
  
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const tokenCount = data.usageMetadata || { promptTokenCount: 0, candidatesTokenCount: 0 };

  return {
    content: content,
    usage: {
      input_tokens: tokenCount.promptTokenCount || 0,
      output_tokens: tokenCount.candidatesTokenCount || 0,
      total_tokens: (tokenCount.promptTokenCount || 0) + (tokenCount.candidatesTokenCount || 0)
    }
  };
}

// Analyze changes between original and humanized content
function analyzeChanges(original: string, humanized: string) {
  const originalWords = original.split(/\s+/).length;
  const humanizedWords = humanized.split(/\s+/).length;
  const originalSentences = original.split(/[.!?]+/).filter(s => s.trim()).length;
  const humanizedSentences = humanized.split(/[.!?]+/).filter(s => s.trim()).length;

  return {
    word_count_change: humanizedWords - originalWords,
    sentence_count_change: humanizedSentences - originalSentences,
    length_percentage_change: ((humanizedWords / originalWords - 1) * 100).toFixed(1),
    average_sentence_length: {
      original: (originalWords / originalSentences).toFixed(1),
      humanized: (humanizedWords / humanizedSentences).toFixed(1)
    }
  };
}
