// AI Provider Management System - Service Layer
// File: src/lib/aiProviderService.ts
// Purpose: Frontend service for interacting with AI provider backend

import { supabase } from './supabase';
import type {
  AIProvider,
  AIModel,
  UserAIPreferences,
  ValidateAPIKeyRequest,
  ValidateAPIKeyResponse,
  AIProxyRequest,
  AIProxyResponse,
  HumanizationRequest,
  HumanizationResponse,
  UsageTrackingRequest,
  UsageTrackingResponse,
  UsageStatsRequest,
  UsageStatsResponse,
} from './types/aiProvider';

class AIProviderServiceClass {
  private providersCache: AIProvider[] | null = null;
  private modelsCache: Map<string, AIModel[]> = new Map();
  private cacheExpiry: number = 5 * 60 * 1000; // 5 minutes
  private lastFetch: number = 0;

  /**
   * Get all active AI providers
   */
  async getProviders(): Promise<AIProvider[]> {
    // Return cached data if available and not expired
    const now = Date.now();
    if (this.providersCache && (now - this.lastFetch) < this.cacheExpiry) {
      return this.providersCache;
    }

    const { data, error } = await supabase
      .from('ai_providers')
      .select('*')
      .eq('is_active', true)
      .order('provider_name');

    if (error) {
      console.error('Error fetching providers:', error);
      throw error;
    }

    this.providersCache = data || [];
    this.lastFetch = now;
    return this.providersCache;
  }

  /**
   * Get provider by ID
   */
  async getProvider(id: string): Promise<AIProvider | null> {
    const providers = await this.getProviders();
    return providers.find(p => p.id === id) || null;
  }

  /**
   * Get provider by name
   */
  async getProviderByName(name: string): Promise<AIProvider | null> {
    const providers = await this.getProviders();
    return providers.find(p => p.provider_name === name) || null;
  }

  /**
   * Get models for a specific provider
   */
  async getModelsByProvider(providerId: string, modelType?: string): Promise<AIModel[]> {
    const cacheKey = `${providerId}:${modelType || 'all'}`;
    
    // Check cache
    if (this.modelsCache.has(cacheKey)) {
      return this.modelsCache.get(cacheKey)!;
    }

    let query = supabase
      .from('ai_models')
      .select('*')
      .eq('provider_id', providerId)
      .eq('is_active', true);

    if (modelType) {
      query = query.eq('model_type', modelType);
    }

    const { data, error } = await query.order('display_name');

    if (error) {
      console.error('Error fetching models:', error);
      throw error;
    }

    const models = data || [];
    this.modelsCache.set(cacheKey, models);
    return models;
  }

  /**
   * Get a specific model by ID
   */
  async getModel(modelId: string): Promise<AIModel | null> {
    const { data, error } = await supabase
      .from('ai_models')
      .select('*')
      .eq('id', modelId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching model:', error);
      return null;
    }

    return data;
  }

  /**
   * Validate an API key for a specific provider
   */
  async validateAPIKey(request: ValidateAPIKeyRequest): Promise<ValidateAPIKeyResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('validate-api-key', {
        body: request
      });

      if (error) {
        console.error('API key validation error:', error);
        return {
          isValid: false,
          error: error.message || 'Validation failed'
        };
      }

      return data.data || data;
    } catch (error: any) {
      console.error('API key validation exception:', error);
      return {
        isValid: false,
        error: error.message || 'Validation failed'
      };
    }
  }

  /**
   * Save an API key (encrypted) for a user
   */
  async saveAPIKey(
    userId: string,
    providerId: string,
    apiKey: string,
    apiKeyName?: string
  ): Promise<boolean> {
    try {
      // Simple encryption (in production, use proper encryption)
      const apiKeyEncrypted = btoa(apiKey); // Base64 encoding as simple encryption

      const { error } = await supabase
        .from('user_api_keys')
        .upsert({
          user_id: userId,
          provider_id: providerId,
          api_key_encrypted: apiKeyEncrypted,
          api_key_name: apiKeyName,
          is_active: true,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error saving API key:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Exception saving API key:', error);
      return false;
    }
  }

  /**
   * Get user's API key for a provider (decrypted)
   */
  async getUserAPIKey(userId: string, providerId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('user_api_keys')
        .select('api_key_encrypted')
        .eq('user_id', userId)
        .eq('provider_id', providerId)
        .eq('is_active', true)
        .maybeSingle();

      if (error || !data) {
        return null;
      }

      // Decrypt (simple base64 decoding)
      return atob(data.api_key_encrypted);
    } catch (error) {
      console.error('Error getting API key:', error);
      return null;
    }
  }

  /**
   * Call AI through the proxy
   */
  async callAI(request: AIProxyRequest): Promise<AIProxyResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-proxy', {
        body: request
      });

      if (error) {
        console.error('AI proxy error:', error);
        throw new Error(error.message || 'AI request failed');
      }

      return data.data || data;
    } catch (error: any) {
      console.error('AI proxy exception:', error);
      throw new Error(error.message || 'AI request failed');
    }
  }

  /**
   * Humanize content using AI
   */
  async humanizeContent(request: HumanizationRequest): Promise<HumanizationResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('content-humanization', {
        body: request
      });

      if (error) {
        console.error('Humanization error:', error);
        throw new Error(error.message || 'Humanization failed');
      }

      return data.data || data;
    } catch (error: any) {
      console.error('Humanization exception:', error);
      throw new Error(error.message || 'Humanization failed');
    }
  }

  /**
   * Track API usage
   */
  async trackUsage(request: UsageTrackingRequest): Promise<UsageTrackingResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('usage-tracking', {
        body: request
      });

      if (error) {
        console.error('Usage tracking error:', error);
        return {
          logged: false,
          estimated_cost: 0,
          total_tokens: 0
        };
      }

      return data.data || data;
    } catch (error) {
      console.error('Usage tracking exception:', error);
      return {
        logged: false,
        estimated_cost: 0,
        total_tokens: 0
      };
    }
  }

  /**
   * Get usage statistics
   */
  async getUsageStats(request: UsageStatsRequest): Promise<UsageStatsResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('usage-tracking', {
        method: 'GET',
        body: request
      });

      if (error) {
        console.error('Usage stats error:', error);
        throw new Error(error.message || 'Failed to fetch usage stats');
      }

      return data.data || data;
    } catch (error: any) {
      console.error('Usage stats exception:', error);
      throw new Error(error.message || 'Failed to fetch usage stats');
    }
  }

  /**
   * Get user's AI preferences
   */
  async getUserPreferences(userId: string): Promise<UserAIPreferences | null> {
    try {
      const { data, error } = await supabase
        .from('user_ai_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching preferences:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Exception fetching preferences:', error);
      return null;
    }
  }

  /**
   * Save user's AI preferences
   */
  async saveUserPreferences(preferences: Partial<UserAIPreferences>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('user_ai_preferences')
        .upsert({
          ...preferences,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error saving preferences:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Exception saving preferences:', error);
      return false;
    }
  }

  /**
   * Get humanization templates
   */
  async getHumanizationTemplates() {
    try {
      const { data, error } = await supabase
        .from('humanization_templates')
        .select('*')
        .eq('is_active', true)
        .order('display_name');

      if (error) {
        console.error('Error fetching templates:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Exception fetching templates:', error);
      return [];
    }
  }

  /**
   * Clear caches
   */
  clearCache() {
    this.providersCache = null;
    this.modelsCache.clear();
    this.lastFetch = 0;
  }
}

// Export singleton instance
export const aiProviderService = new AIProviderServiceClass();

// Export class for testing
export { AIProviderServiceClass };
