// AI Provider Management - Mock Data
// File: src/lib/mockData/aiProviderMockData.ts
// Purpose: Mock data for demo version without backend

// Simple types for demo UI (not using complex backend types)
export interface SimpleProvider {
  id: string;
  name: string;
  description: string;
  icon_url?: string;
  is_active: boolean;
}

export interface SimpleModel {
  id: string;
  provider_id: string;
  name: string;
  description?: string;
  context_window?: number;
  max_output_tokens?: number;
  pricing?: {
    input: number;
    output: number;
  };
  capabilities?: {
    vision?: boolean;
    function_calling?: boolean;
    json_mode?: boolean;
  };
  best_for?: string;
}

export interface SimpleHumanizationTemplate {
  id: string;
  name: string;
  description: string;
  techniques: string[];
}

// Mock Providers
export const mockProviders: SimpleProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Leading AI models including GPT-4, DALL-E, and Whisper',
    icon_url: 'https://openai.com/favicon.ico',
    is_active: true,
  },
  {
    id: 'claude',
    name: 'Claude (Anthropic)',
    description: 'Advanced language models by Anthropic',
    icon_url: 'https://www.anthropic.com/favicon.ico',
    is_active: true,
  },
  {
    id: 'gemini',
    name: 'Gemini (Google)',
    description: 'Google\'s multimodal AI models',
    icon_url: 'https://ai.google.dev/favicon.ico',
    is_active: true,
  }
];

// Mock Models
export const mockModels: SimpleModel[] = [
  // OpenAI Models
  {
    id: 'gpt-4o',
    provider_id: 'openai',
    name: 'GPT-4o',
    description: 'Most advanced GPT-4 model with multimodal capabilities',
    context_window: 128000,
    max_output_tokens: 4096,
    pricing: { input: 5, output: 15 },
    capabilities: { vision: true, function_calling: true, json_mode: true },
    best_for: 'Complex tasks requiring advanced reasoning',
  },
  {
    id: 'gpt-4o-mini',
    provider_id: 'openai',
    name: 'GPT-4o Mini',
    description: 'Affordable and fast GPT-4o variant',
    context_window: 128000,
    max_output_tokens: 16384,
    pricing: { input: 0.15, output: 0.6 },
    capabilities: { vision: true, function_calling: true, json_mode: true },
    best_for: 'High-volume tasks, customer support',
  },
  {
    id: 'gpt-4-turbo',
    provider_id: 'openai',
    name: 'GPT-4 Turbo',
    description: 'Fast and powerful GPT-4 model',
    context_window: 128000,
    max_output_tokens: 4096,
    pricing: { input: 10, output: 30 },
    capabilities: { vision: true, function_calling: true, json_mode: true },
    best_for: 'Vision tasks, complex problem solving',
  },
  {
    id: 'gpt-4',
    provider_id: 'openai',
    name: 'GPT-4',
    description: 'Original GPT-4 model',
    context_window: 8192,
    max_output_tokens: 8192,
    pricing: { input: 30, output: 60 },
    capabilities: { vision: false, function_calling: true, json_mode: false },
    best_for: 'Detailed analysis, creative writing',
  },
  {
    id: 'gpt-3.5-turbo',
    provider_id: 'openai',
    name: 'GPT-3.5 Turbo',
    description: 'Fast and cost-effective model',
    context_window: 16385,
    max_output_tokens: 4096,
    pricing: { input: 0.5, output: 1.5 },
    capabilities: { vision: false, function_calling: true, json_mode: false },
    best_for: 'General tasks, chatbots',
  },
  
  // Claude Models
  {
    id: 'claude-3-5-sonnet',
    provider_id: 'claude',
    name: 'Claude 3.5 Sonnet',
    description: 'Most intelligent Claude model with best performance',
    context_window: 200000,
    max_output_tokens: 8192,
    pricing: { input: 3, output: 15 },
    capabilities: { vision: true, function_calling: true, json_mode: false },
    best_for: 'Complex tasks, coding, analysis',
  },
  {
    id: 'claude-3-opus',
    provider_id: 'claude',
    name: 'Claude 3 Opus',
    description: 'Most powerful Claude 3 model',
    context_window: 200000,
    max_output_tokens: 4096,
    pricing: { input: 15, output: 75 },
    capabilities: { vision: true, function_calling: false, json_mode: false },
    best_for: 'Highest quality, complex reasoning',
  },
  {
    id: 'claude-3-sonnet',
    provider_id: 'claude',
    name: 'Claude 3 Sonnet',
    description: 'Balanced Claude model',
    context_window: 200000,
    max_output_tokens: 4096,
    pricing: { input: 3, output: 15 },
    capabilities: { vision: true, function_calling: false, json_mode: false },
    best_for: 'Balanced performance and cost',
  },
  {
    id: 'claude-3-haiku',
    provider_id: 'claude',
    name: 'Claude 3 Haiku',
    description: 'Fastest and most compact Claude model',
    context_window: 200000,
    max_output_tokens: 4096,
    pricing: { input: 0.25, output: 1.25 },
    capabilities: { vision: true, function_calling: false, json_mode: false },
    best_for: 'Speed-critical tasks, simple queries',
  },
  
  // Gemini Models
  {
    id: 'gemini-1.5-pro',
    provider_id: 'gemini',
    name: 'Gemini 1.5 Pro',
    description: 'Most capable Gemini model with massive context',
    context_window: 2000000,
    max_output_tokens: 8192,
    pricing: { input: 1.25, output: 5 },
    capabilities: { vision: true, function_calling: true, json_mode: true },
    best_for: 'Long documents, multimodal tasks',
  },
  {
    id: 'gemini-1.5-flash',
    provider_id: 'gemini',
    name: 'Gemini 1.5 Flash',
    description: 'Fast and efficient Gemini model',
    context_window: 1000000,
    max_output_tokens: 8192,
    pricing: { input: 0.075, output: 0.3 },
    capabilities: { vision: true, function_calling: true, json_mode: true },
    best_for: 'High-frequency tasks, quick responses',
  },
  {
    id: 'gemini-1.0-pro',
    provider_id: 'gemini',
    name: 'Gemini 1.0 Pro',
    description: 'Original Gemini Pro model',
    context_window: 32760,
    max_output_tokens: 2048,
    pricing: { input: 0.5, output: 1.5 },
    capabilities: { vision: false, function_calling: false, json_mode: false },
    best_for: 'Text generation, general tasks',
  },
];

// Mock Humanization Templates (matching HumanizationTemplate from types)
export const mockHumanizationTemplates: Array<{
  id: string;
  display_name: string;
  description: string;
  style_modifiers: Record<string, any>;
}> = [
  {
    id: 'formal',
    display_name: 'Formal Professional',
    description: 'Business-appropriate, structured tone',
    style_modifiers: {
      'sentence_structure': 'complex',
      'vocabulary': 'professional',
      'tone': 'authoritative'
    }
  },
  {
    id: 'casual',
    display_name: 'Casual Conversational',
    description: 'Friendly, approachable communication',
    style_modifiers: {
      'sentence_structure': 'simple',
      'vocabulary': 'everyday',
      'tone': 'friendly'
    }
  },
  {
    id: 'academic',
    display_name: 'Academic Scholarly',
    description: 'Research-oriented, precise language',
    style_modifiers: {
      'sentence_structure': 'detailed',
      'vocabulary': 'technical',
      'tone': 'objective'
    }
  },
  {
    id: 'creative',
    display_name: 'Creative Expressive',
    description: 'Imaginative, engaging narrative',
    style_modifiers: {
      'sentence_structure': 'varied',
      'vocabulary': 'descriptive',
      'tone': 'expressive'
    }
  },
  {
    id: 'business',
    display_name: 'Business Concise',
    description: 'Clear, action-oriented messaging',
    style_modifiers: {
      'sentence_structure': 'direct',
      'vocabulary': 'results-focused',
      'tone': 'confident'
    }
  }
];

// Helper functions
export const getModelsByProviderId = (providerId: string): SimpleModel[] => {
  return mockModels.filter(m => m.provider_id === providerId);
};

export const getProviderByName = (name: string): SimpleProvider | undefined => {
  return mockProviders.find(p => p.name.toLowerCase().includes(name.toLowerCase()));
};

export const getModelById = (modelId: string): SimpleModel | undefined => {
  return mockModels.find(m => m.id === modelId);
};
