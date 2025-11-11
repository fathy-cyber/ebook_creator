// AI Provider Management System - TypeScript Types
// File: src/lib/types/aiProvider.ts
// Purpose: Type definitions for AI providers, models, and related entities

export interface AIProvider {
  id: string;
  provider_name: 'openai' | 'claude' | 'gemini';
  display_name: string;
  description: string;
  api_base_url: string;
  is_active: boolean;
  icon_url?: string;
  documentation_url?: string;
  created_at: string;
  updated_at: string;
}

export interface AIModel {
  id: string;
  provider_id: string;
  model_id: string;
  display_name: string;
  model_type: 'text' | 'image' | 'audio' | 'embedding';
  context_length?: number;
  max_tokens?: number;
  supports_streaming: boolean;
  supports_vision: boolean;
  supports_functions: boolean;
  cost_per_1k_input_tokens?: number;
  cost_per_1k_output_tokens?: number;
  is_active: boolean;
  capabilities?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface UserAPIKey {
  id: string;
  user_id: string;
  provider_id: string;
  api_key_encrypted: string;
  api_key_name?: string;
  last_validated_at?: string;
  is_valid: boolean;
  validation_error?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserAIPreferences {
  id: string;
  user_id: string;
  selected_provider_id?: string;
  selected_model_id?: string;
  default_temperature: number;
  default_max_tokens: number;
  auto_switch_on_error: boolean;
  fallback_provider_id?: string;
  fallback_model_id?: string;
  preferences?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface AIUsageLog {
  id: string;
  user_id: string;
  provider_id: string;
  model_id: string;
  request_type: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  estimated_cost?: number;
  latency_ms?: number;
  status: 'success' | 'error' | 'rate_limited';
  error_message?: string;
  request_metadata?: Record<string, any>;
  created_at: string;
}

export interface HumanizationTemplate {
  id: string;
  template_name: string;
  display_name: string;
  description?: string;
  tone: 'formal' | 'casual' | 'academic' | 'creative' | 'business';
  style_modifiers: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// API Request/Response Types

export interface ValidateAPIKeyRequest {
  provider: string;
  apiKey: string;
  modelId?: string;
}

export interface ValidateAPIKeyResponse {
  isValid: boolean;
  error: string;
  modelInfo?: {
    model: string;
    usage?: any;
  };
}

export interface AIProxyRequest {
  provider: string;
  model: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  apiKey: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIProxyResponse {
  provider: string;
  model: string;
  content: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
  latency_ms: number;
}

export interface HumanizationRequest {
  content: string;
  tone: 'formal' | 'casual' | 'academic' | 'creative' | 'business';
  provider: string;
  model: string;
  apiKey: string;
  humanizationMode?: 'light' | 'balanced' | 'heavy';
}

export interface HumanizationResponse {
  original: string;
  humanized: string;
  changes: {
    word_count_change: number;
    sentence_count_change: number;
    length_percentage_change: string;
    average_sentence_length: {
      original: string;
      humanized: string;
    };
  };
  tone: string;
  mode: string;
  latency_ms: number;
  usage: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
}

export interface UsageTrackingRequest {
  userId: string;
  providerId: string;
  modelId: string;
  requestType: string;
  inputTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
  status?: 'success' | 'error' | 'rate_limited';
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface UsageTrackingResponse {
  logged: boolean;
  usage_id?: string;
  estimated_cost: number;
  total_tokens: number;
}

export interface UsageStatsRequest {
  userId: string;
  timeRange?: '7d' | '30d' | '90d' | 'all';
}

export interface UsageStatsResponse {
  time_range: string;
  total_requests: number;
  statistics: {
    total_cost: string;
    total_tokens: number;
    total_input_tokens: number;
    total_output_tokens: number;
    average_latency_ms: number;
    success_rate: string;
    by_provider: Record<string, {
      count: number;
      cost: number;
      tokens: number;
    }>;
    by_request_type: Record<string, {
      count: number;
      cost: number;
      tokens: number;
    }>;
  };
  recent_logs: AIUsageLog[];
}

// Component Props Types

export interface AIProviderSettingsProps {
  onProviderChange?: (provider: AIProvider) => void;
  onModelChange?: (model: AIModel) => void;
  onAPIKeyValidated?: (isValid: boolean) => void;
}

export interface ContentHumanizationPanelProps {
  content: string;
  onHumanized?: (humanizedContent: string) => void;
  provider?: AIProvider;
  model?: AIModel;
}

export interface UsageDashboardProps {
  userId: string;
  timeRange?: '7d' | '30d' | '90d' | 'all';
}

export interface APIKeyManagerProps {
  provider: AIProvider;
  onKeyValidated: (isValid: boolean, error?: string) => void;
  onKeySaved: (success: boolean) => void;
}

export interface ModelSelectorProps {
  provider?: AIProvider;
  selectedModelId?: string;
  onModelSelect: (model: AIModel) => void;
  modelType?: 'text' | 'image' | 'audio' | 'embedding';
}

// Service Layer Types

export interface AIProviderService {
  getProviders(): Promise<AIProvider[]>;
  getProvider(id: string): Promise<AIProvider | null>;
  getProviderByName(name: string): Promise<AIProvider | null>;
  getModelsByProvider(providerId: string, modelType?: string): Promise<AIModel[]>;
  getModel(modelId: string): Promise<AIModel | null>;
  validateAPIKey(request: ValidateAPIKeyRequest): Promise<ValidateAPIKeyResponse>;
  saveAPIKey(userId: string, providerId: string, apiKey: string, apiKeyName?: string): Promise<boolean>;
  callAI(request: AIProxyRequest): Promise<AIProxyResponse>;
  humanizeContent(request: HumanizationRequest): Promise<HumanizationResponse>;
  trackUsage(request: UsageTrackingRequest): Promise<UsageTrackingResponse>;
  getUsageStats(request: UsageStatsRequest): Promise<UsageStatsResponse>;
  getUserPreferences(userId: string): Promise<UserAIPreferences | null>;
  saveUserPreferences(preferences: Partial<UserAIPreferences>): Promise<boolean>;
}

// Utility Types

export interface ProviderStatus {
  provider: AIProvider;
  isConnected: boolean;
  hasValidKey: boolean;
  lastChecked?: Date;
  error?: string;
}

export interface ModelWithProvider extends AIModel {
  provider: AIProvider;
}

export interface UsageSummary {
  today: number;
  thisWeek: number;
  thisMonth: number;
  totalCost: number;
}

// Enum-like constants for better type safety

export const ProviderNames = {
  OPENAI: 'openai',
  CLAUDE: 'claude',
  GEMINI: 'gemini',
} as const;

export const ModelTypes = {
  TEXT: 'text',
  IMAGE: 'image',
  AUDIO: 'audio',
  EMBEDDING: 'embedding',
} as const;

export const HumanizationTones = {
  FORMAL: 'formal',
  CASUAL: 'casual',
  ACADEMIC: 'academic',
  CREATIVE: 'creative',
  BUSINESS: 'business',
} as const;

export const HumanizationModes = {
  LIGHT: 'light',
  BALANCED: 'balanced',
  HEAVY: 'heavy',
} as const;

export const UsageStatus = {
  SUCCESS: 'success',
  ERROR: 'error',
  RATE_LIMITED: 'rate_limited',
} as const;
