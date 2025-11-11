// AI Provider Settings Component (Demo Version)
// File: src/components/ai-provider/AIProviderSettings.tsx
// Purpose: Provider/model selection and API key management UI

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { aiProviderDemoService } from '@/lib/aiProviderDemoService';
import type { SimpleProvider, SimpleModel } from "@/lib/mockData/aiProviderMockData";
import { Button } from '../ui';
import { Check, X, Loader2, Info, ExternalLink, Eye, EyeOff } from 'lucide-react';

export const AIProviderSettings: React.FC = () => {
  const [providers, setProviders] = useState<SimpleProvider[]>([]);
  const [models, setModels] = useState<SimpleModel[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<SimpleProvider | null>(null);
  const [selectedModel, setSelectedModel] = useState<SimpleModel | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const demoUserId = 'demo-user-001'; // Demo user ID for localStorage

  useEffect(() => {
    loadProviders();
  }, []);

  useEffect(() => {
    if (selectedProvider) {
      loadModels(selectedProvider.id);
      loadSavedAPIKey(selectedProvider.id);
    }
  }, [selectedProvider]);

  const loadProviders = async () => {
    try {
      const data = await aiProviderDemoService.getProviders();
      setProviders(data);
      if (data.length > 0) {
        setSelectedProvider(data[0]);
      }
    } catch (error) {
      toast.error('Failed to load providers');
    } finally {
      setLoading(false);
    }
  };

  const loadModels = async (providerId: string) => {
    try {
      const data = await aiProviderDemoService.getModelsByProvider(providerId);
      setModels(data);
      if (data.length > 0) {
        setSelectedModel(data[0]);
      }
    } catch (error) {
      toast.error('Failed to load models');
    }
  };

  const loadSavedAPIKey = async (providerId: string) => {
    try {
      const savedKey = await aiProviderDemoService.getUserAPIKey(demoUserId, providerId);
      if (savedKey) {
        setApiKey(savedKey);
        setIsValid(true);
      } else {
        setApiKey('');
        setIsValid(null);
      }
    } catch (error) {
      console.error('Failed to load saved API key:', error);
    }
  };

  const handleProviderChange = (providerId: string) => {
    const provider = providers.find(p => p.id === providerId);
    if (provider) {
      setSelectedProvider(provider);
      setIsValid(null);
    }
  };

  const handleTestConnection = async () => {
    if (!selectedProvider || !apiKey) {
      toast.error('Please select a provider and enter an API key');
      return;
    }

    setValidating(true);
    try {
      const result = await aiProviderDemoService.validateAPIKey(
        selectedProvider.id,
        apiKey
      );

      setIsValid(result.isValid);
      if (result.isValid) {
        toast.success('API key validated successfully!');
      } else {
        toast.error(`Validation failed: ${result.error}`);
      }
    } catch (error: any) {
      toast.error(`Validation error: ${error.message}`);
      setIsValid(false);
    } finally {
      setValidating(false);
    }
  };

  const handleSaveAPIKey = async () => {
    if (!selectedProvider || !apiKey) {
      toast.error('Please select a provider and enter an API key');
      return;
    }

    setSaving(true);
    try {
      const success = await aiProviderDemoService.saveAPIKey(
        demoUserId,
        selectedProvider.id,
        apiKey,
        `${selectedProvider.name} Key`
      );

      if (success) {
        toast.success('API key saved successfully!');
        await aiProviderDemoService.saveUserPreferences(demoUserId, {
          selected_provider_id: selectedProvider.id,
          selected_model_id: selectedModel?.id
        });
      } else {
        toast.error('Failed to save API key');
      }
    } catch (error) {
      toast.error('Error saving API key');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">AI Provider Settings</h3>
          <p className="text-sm text-neutral-600 mt-1">
            Choose your AI provider and configure API access
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
          <Info className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-medium text-blue-700">Demo Mode</span>
        </div>
      </div>

      {/* Provider Selection */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-neutral-700">
          AI Provider
        </label>
        <select
          value={selectedProvider?.id || ''}
          onChange={(e) => handleProviderChange(e.target.value)}
          className="w-full px-4 py-2.5 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {providers.map(provider => (
            <option key={provider.id} value={provider.id}>
              {provider.name}
            </option>
          ))}
        </select>
        {selectedProvider && (
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <span>{selectedProvider.description}</span>
            <a
              href={selectedProvider.icon_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700"
            >
              Docs
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>

      {/* Model Selection */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-neutral-700">
          Model
        </label>
        <select
          value={selectedModel?.id || ''}
          onChange={(e) => {
            const model = models.find(m => m.id === e.target.value);
            setSelectedModel(model || null);
          }}
          className="w-full px-4 py-2.5 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          disabled={models.length === 0}
        >
          {models.map(model => (
            <option key={model.id} value={model.id}>
              {model.name}
              {model.context_window && ` (${(model.context_window / 1000).toFixed(0)}K context)`}
            </option>
          ))}
        </select>
        {selectedModel && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-neutral-50 px-3 py-2 rounded border border-neutral-200">
              <div className="text-neutral-600">Input Cost</div>
              <div className="font-medium text-neutral-900">
                ${(selectedModel.pricing?.input || 0).toFixed(5)}/1K tokens
              </div>
            </div>
            <div className="bg-neutral-50 px-3 py-2 rounded border border-neutral-200">
              <div className="text-neutral-600">Output Cost</div>
              <div className="font-medium text-neutral-900">
                ${(selectedModel.pricing?.output || 0).toFixed(5)}/1K tokens
              </div>
            </div>
          </div>
        )}
      </div>

      {/* API Key Input */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-neutral-700">
          API Key
        </label>
        <div className="relative">
          <input
            type={showApiKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setIsValid(null);
            }}
            placeholder={`Enter your ${selectedProvider?.name} API key`}
            className="w-full px-4 py-2.5 pr-10 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
          />
          <button
            onClick={() => setShowApiKey(!showApiKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            type="button"
          >
            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        
        {/* Validation Status */}
        {isValid !== null && (
          <div className={`flex items-center gap-2 p-3 rounded-lg ${
            isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            {isValid ? (
              <>
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span className="text-sm text-green-700 font-medium">Valid API Key</span>
              </>
            ) : (
              <>
                <X className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span className="text-sm text-red-700 font-medium">Invalid API Key</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleTestConnection}
          disabled={!apiKey || validating}
          variant="outline"
          className="flex-1"
        >
          {validating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing...
            </>
          ) : (
            'Test Connection'
          )}
        </Button>
        <Button
          onClick={handleSaveAPIKey}
          disabled={!apiKey || saving || isValid === false}
          className="flex-1"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            'Save API Key'
          )}
        </Button>
      </div>

      {/* Demo Info */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex gap-3">
          <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Demo Mode Active</p>
            <p className="text-amber-700">
              This is a demo interface. API keys are stored locally in your browser for testing purposes only. 
              To use real AI providers, deploy the full backend system.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
