// AI Provider Management - Demo Service (No Backend Required)
// File: src/lib/aiProviderDemoService.ts
// Purpose: Demo version using localStorage and mock responses

import {
  mockProviders,
  mockModels,
  mockHumanizationTemplates,
  getModelsByProviderId,
  getProviderByName,
  getModelById
} from './mockData/aiProviderMockData';

const DEMO_STORAGE_KEYS = {
  API_KEYS: 'proebook_demo_api_keys',
  PREFERENCES: 'proebook_demo_preferences',
  USAGE_LOGS: 'proebook_demo_usage_logs',
};

class AIProviderDemoServiceClass {
  /**
   * Get all active AI providers (from mock data)
   */
  async getProviders() {
    // Simulate API delay
    await this.simulateDelay(300);
    return mockProviders;
  }

  /**
   * Get provider by ID
   */
  async getProvider(id: string) {
    await this.simulateDelay(200);
    return mockProviders.find(p => p.id === id) || null;
  }

  /**
   * Get provider by name
   */
  async getProviderByName(name: string) {
    await this.simulateDelay(200);
    return getProviderByName(name) || null;
  }

  /**
   * Get models for a specific provider
   */
  async getModelsByProvider(providerId: string) {
    await this.simulateDelay(300);
    let models = getModelsByProviderId(providerId);
    return models.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Get a specific model by ID
   */
  async getModel(modelId: string) {
    await this.simulateDelay(200);
    return getModelById(modelId) || null;
  }

  /**
   * Validate an API key (mock validation)
   */
  async validateAPIKey(provider: string, apiKey: string) {
    await this.simulateDelay(1500); // Simulate API call

    // Simple validation - check if key has reasonable format
    const isValid = apiKey.length > 10;
    
    if (isValid) {
      return {
        isValid: true,
        error: '',
        modelInfo: {
          model: 'demo-model',
          usage: { total_tokens: 0 }
        }
      };
    } else {
      return {
        isValid: false,
        error: 'Invalid API key format. Key must be at least 10 characters.'
      };
    }
  }

  /**
   * Save an API key (to localStorage)
   */
  async saveAPIKey(
    userId: string,
    providerId: string,
    apiKey: string,
    apiKeyName?: string
  ): Promise<boolean> {
    try {
      await this.simulateDelay(500);
      
      const keys = this.getStoredAPIKeys();
      const newKey = {
        userId,
        providerId,
        apiKey: btoa(apiKey), // Simple encoding
        apiKeyName,
        savedAt: new Date().toISOString()
      };
      
      // Update or add key
      const existingIndex = keys.findIndex(
        k => k.userId === userId && k.providerId === providerId
      );
      
      if (existingIndex >= 0) {
        keys[existingIndex] = newKey;
      } else {
        keys.push(newKey);
      }
      
      localStorage.setItem(DEMO_STORAGE_KEYS.API_KEYS, JSON.stringify(keys));
      return true;
    } catch (error) {
      console.error('Error saving API key:', error);
      return false;
    }
  }

  /**
   * Get user's API key for a provider
   */
  async getUserAPIKey(userId: string, providerId: string): Promise<string | null> {
    try {
      const keys = this.getStoredAPIKeys();
      const key = keys.find(k => k.userId === userId && k.providerId === providerId);
      return key ? atob(key.apiKey) : null;
    } catch (error) {
      console.error('Error getting API key:', error);
      return null;
    }
  }

  /**
   * Humanize content (mock implementation)
   */
  async humanizeContent(
    content: string,
    tone: string,
    mode: string
  ): Promise<any> {
    await this.simulateDelay(2000); // Simulate AI processing

    // Mock humanization - add some variations based on mode
    let humanized = content;
    
    if (mode === 'light') {
      // Light changes - just add some natural flow
      humanized = content
        .replace(/\. /g, '... ')
        .replace(/Additionally, /g, 'Also, ')
        .replace(/However, /g, 'But ')
        .replace(/Therefore, /g, 'So ')
        .slice(0, -4) + '.';
    } else if (mode === 'balanced') {
      // Moderate changes
      humanized = content
        .replace(/is /g, "'s ")
        .replace(/are /g, "'re ")
        .replace(/It is /g, "It's ")
        .replace(/\. /g, '. You know, ')
        .replace(/Additionally, /g, 'Plus, ')
        .replace(/However, /g, "But here's the thing - ")
        .replace(/Therefore, /g, 'So basically, ');
    } else {
      // Heavy transformation
      const sentences = content.split('. ');
      humanized = sentences.map((s, i) => {
        if (i === 0) return s + ', honestly';
        if (i === sentences.length - 1) return 'At the end of the day, ' + s.toLowerCase();
        return 'Actually, ' + s.toLowerCase();
      }).join('. ');
    }

    const originalLength = content.length;
    const humanizedLength = humanized.length;

    return {
      original: content,
      humanized: humanized,
      statistics: {
        originalLength,
        humanizedLength,
        readabilityScore: Math.floor(Math.random() * 30) + 70, // 70-100
        sentenceVariation: Math.floor(Math.random() * 30) + 70, // 70-100%
        vocabularyDiversity: Math.floor(Math.random() * 30) + 65, // 65-95%
      }
    };
  }

  /**
   * Get usage statistics (mock data) - Simplified version for demo
   */
  async getUsageStats(timeRange: 'today' | 'week' | 'month' = 'week'): Promise<any> {
    await this.simulateDelay(800);

    // Generate mock usage stats
    const multiplier = timeRange === 'today' ? 1 : timeRange === 'week' ? 7 : 30;
    
    return {
      totalRequests: 1543 * multiplier,
      totalTokens: 2847293 * multiplier,
      totalCost: 45.67 * multiplier,
      byProvider: {
        openai: {
          requests: 823 * multiplier,
          tokens: 1598234 * multiplier,
          cost: 28.43 * multiplier,
        },
        claude: {
          requests: 478 * multiplier,
          tokens: 892384 * multiplier,
          cost: 12.87 * multiplier,
        },
        gemini: {
          requests: 242 * multiplier,
          tokens: 356675 * multiplier,
          cost: 4.37 * multiplier,
        },
      },
      byModel: {
        'gpt-4o-mini': {
          requests: 534 * multiplier,
          tokens: 984234 * multiplier,
          cost: 12.45 * multiplier,
        },
        'gpt-4o': {
          requests: 289 * multiplier,
          tokens: 614000 * multiplier,
          cost: 15.98 * multiplier,
        },
        'claude-3-5-sonnet': {
          requests: 312 * multiplier,
          tokens: 623984 * multiplier,
          cost: 8.76 * multiplier,
        },
        'claude-3-haiku': {
          requests: 166 * multiplier,
          tokens: 268400 * multiplier,
          cost: 4.11 * multiplier,
        },
        'gemini-1.5-flash': {
          requests: 242 * multiplier,
          tokens: 356675 * multiplier,
          cost: 4.37 * multiplier,
        },
      },
      recentActivity: Array.from({ length: 20 }, (_, i) => ({
        timestamp: new Date(Date.now() - i * 3600000).toISOString(),
        provider: ['openai', 'claude', 'gemini'][i % 3],
        model: ['gpt-4o-mini', 'claude-3-5-sonnet', 'gemini-1.5-flash'][i % 3],
        tokens: Math.floor(Math.random() * 10000) + 2000,
        cost: Math.random() * 0.5 + 0.05,
      })),
    };
  }

  /**
   * Track usage (add to localStorage)
   */
  async trackUsage(
    userId: string,
    providerId: string,
    modelId: string,
    requestType: string,
    inputTokens: number,
    outputTokens: number
  ): Promise<void> {
    try {
      const logs = this.getStoredUsageLogs(userId);
      
      const model = getModelById(modelId);
      const estimatedCost = model && model.pricing
        ? (inputTokens / 1000) * model.pricing.input + 
          (outputTokens / 1000) * model.pricing.output
        : 0;

      logs.push({
        id: `log-${Date.now()}`,
        user_id: userId,
        provider_id: providerId,
        model_id: modelId,
        request_type: requestType,
        input_tokens: inputTokens,
        output_tokens: outputTokens,
        total_tokens: inputTokens + outputTokens,
        estimated_cost: estimatedCost,
        latency_ms: Math.floor(Math.random() * 3000) + 1000,
        status: 'success',
        created_at: new Date().toISOString()
      });

      localStorage.setItem(DEMO_STORAGE_KEYS.USAGE_LOGS, JSON.stringify(logs));
    } catch (error) {
      console.error('Error tracking usage:', error);
    }
  }

  /**
   * Get humanization templates
   */
  async getHumanizationTemplates() {
    await this.simulateDelay(300);
    return mockHumanizationTemplates;
  }

  /**
   * Get user preferences
   */
  async getUserPreferences(userId: string) {
    try {
      const prefsJson = localStorage.getItem(DEMO_STORAGE_KEYS.PREFERENCES);
      if (!prefsJson) return null;
      
      const allPrefs = JSON.parse(prefsJson);
      return allPrefs[userId] || null;
    } catch (error) {
      console.error('Error getting preferences:', error);
      return null;
    }
  }

  /**
   * Save user preferences
   */
  async saveUserPreferences(userId: string, preferences: any): Promise<boolean> {
    try {
      await this.simulateDelay(500);
      
      const prefsJson = localStorage.getItem(DEMO_STORAGE_KEYS.PREFERENCES) || '{}';
      const allPrefs = JSON.parse(prefsJson);
      
      allPrefs[userId] = {
        ...allPrefs[userId],
        ...preferences,
        updated_at: new Date().toISOString()
      };
      
      localStorage.setItem(DEMO_STORAGE_KEYS.PREFERENCES, JSON.stringify(allPrefs));
      return true;
    } catch (error) {
      console.error('Error saving preferences:', error);
      return false;
    }
  }

  // Helper methods

  private getStoredAPIKeys(): any[] {
    try {
      const keysJson = localStorage.getItem(DEMO_STORAGE_KEYS.API_KEYS);
      return keysJson ? JSON.parse(keysJson) : [];
    } catch {
      return [];
    }
  }

  private getStoredUsageLogs(userId: string): any[] {
    try {
      const logsJson = localStorage.getItem(DEMO_STORAGE_KEYS.USAGE_LOGS);
      const allLogs = logsJson ? JSON.parse(logsJson) : [];
      return allLogs.filter((log: any) => log.user_id === userId);
    } catch {
      return [];
    }
  }

  private simulateDelay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const aiProviderDemoService = new AIProviderDemoServiceClass();
