import React, { useState } from 'react';
import { GitCompare, Check, X, Minus } from 'lucide-react';
import { mockProviders, mockModels } from '../../lib/mockData/aiProviderMockData';

interface ModelCapability {
  name: string;
  getValue: (model: typeof mockModels[0]) => string | boolean | number | null;
  format?: (value: any) => string;
}

const capabilities: ModelCapability[] = [
  {
    name: 'Provider',
    getValue: (model) => {
      const provider = mockProviders.find(p => p.id === model.provider_id);
      return provider?.name || model.provider_id;
    },
  },
  {
    name: 'Context Window',
    getValue: (model) => model.context_window || null,
    format: (value) => value ? `${(value / 1000).toFixed(0)}K tokens` : 'N/A',
  },
  {
    name: 'Input Price',
    getValue: (model) => model.pricing?.input || null,
    format: (value) => value ? `$${value}/M tokens` : 'N/A',
  },
  {
    name: 'Output Price',
    getValue: (model) => model.pricing?.output || null,
    format: (value) => value ? `$${value}/M tokens` : 'N/A',
  },
  {
    name: 'Supports Vision',
    getValue: (model) => model.capabilities?.vision || false,
  },
  {
    name: 'Supports Tools',
    getValue: (model) => model.capabilities?.function_calling || false,
  },
  {
    name: 'Supports JSON',
    getValue: (model) => model.capabilities?.json_mode || false,
  },
  {
    name: 'Max Output Tokens',
    getValue: (model) => model.max_output_tokens || null,
    format: (value) => value ? `${(value / 1000).toFixed(0)}K tokens` : 'N/A',
  },
];

export const ModelComparison: React.FC = () => {
  const [selectedModels, setSelectedModels] = useState<string[]>([
    'gpt-4o',
    'claude-3-5-sonnet',
    'gemini-1.5-pro',
  ]);

  const [availableProvider, setAvailableProvider] = useState<string>('all');

  const availableModels = availableProvider === 'all' 
    ? mockModels 
    : mockModels.filter(m => m.provider_id === availableProvider);

  const toggleModel = (modelId: string) => {
    if (selectedModels.includes(modelId)) {
      setSelectedModels(selectedModels.filter(id => id !== modelId));
    } else if (selectedModels.length < 4) {
      setSelectedModels([...selectedModels, modelId]);
    }
  };

  const renderCapabilityValue = (capability: ModelCapability, model: typeof mockModels[0]) => {
    const value = capability.getValue(model);
    
    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-5 h-5 text-green-600 mx-auto" />
      ) : (
        <X className="w-5 h-5 text-gray-300 mx-auto" />
      );
    }
    
    if (value === null || value === undefined) {
      return <Minus className="w-5 h-5 text-gray-300 mx-auto" />;
    }
    
    const formattedValue = capability.format ? capability.format(value) : String(value);
    return <span className="text-sm text-gray-900">{formattedValue}</span>;
  };

  const getComparisonScore = (modelId: string): number => {
    const model = mockModels.find(m => m.id === modelId);
    if (!model) return 0;

    let score = 0;
    
    // Context window score (0-30)
    if (model.context_window) {
      score += Math.min(30, (model.context_window / 200000) * 30);
    }
    
    // Price score (0-30, lower is better)
    if (model.pricing) {
      const avgPrice = (model.pricing.input + model.pricing.output) / 2;
      score += Math.max(0, 30 - (avgPrice / 20) * 30);
    }
    
    // Capabilities score (0-40)
    if (model.capabilities?.vision) score += 10;
    if (model.capabilities?.function_calling) score += 10;
    if (model.capabilities?.json_mode) score += 10;
    if (model.max_output_tokens && model.max_output_tokens > 4000) score += 10;
    
    return Math.round(score);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <GitCompare className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Model Comparison</h3>
      </div>

      {/* Model Selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-semibold text-gray-900">
            Select Models to Compare ({selectedModels.length}/4)
          </h4>
          <select
            value={availableProvider}
            onChange={(e) => setAvailableProvider(e.target.value)}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Providers</option>
            {mockProviders.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {availableModels.map((model) => {
            const isSelected = selectedModels.includes(model.id);
            const canSelect = selectedModels.length < 4 || isSelected;

            return (
              <button
                key={model.id}
                onClick={() => toggleModel(model.id)}
                disabled={!canSelect}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : canSelect
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                }`}
              >
                <div className="font-medium truncate">{model.name}</div>
                <div className="text-xs opacity-75 capitalize">{model.provider_id}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      {selectedModels.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 sticky left-0 bg-gray-50 z-10">
                    Feature
                  </th>
                  {selectedModels.map((modelId) => {
                    const model = mockModels.find(m => m.id === modelId);
                    return (
                      <th key={modelId} className="px-4 py-3 text-center text-sm font-semibold text-gray-900 min-w-[160px]">
                        <div>{model?.name}</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {capabilities.map((capability, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700 sticky left-0 bg-inherit z-10">
                      {capability.name}
                    </td>
                    {selectedModels.map((modelId) => {
                      const model = mockModels.find(m => m.id === modelId);
                      return (
                        <td key={modelId} className="px-4 py-3 text-center">
                          {model ? renderCapabilityValue(capability, model) : '-'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-blue-50 font-semibold">
                  <td className="px-4 py-3 text-sm text-gray-900 sticky left-0 bg-blue-50 z-10">
                    Overall Score
                  </td>
                  {selectedModels.map((modelId) => (
                    <td key={modelId} className="px-4 py-3 text-center">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white font-bold">
                        {getComparisonScore(modelId)}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Model Details */}
      {selectedModels.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selectedModels.map((modelId) => {
            const model = mockModels.find(m => m.id === modelId);
            if (!model) return null;

            const score = getComparisonScore(modelId);
            const provider = mockProviders.find(p => p.id === model.provider_id);

            return (
              <div key={modelId} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h5 className="font-semibold text-gray-900">{model.name}</h5>
                    <p className="text-sm text-gray-600">{provider?.name}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{score}</div>
                    <div className="text-xs text-gray-500">Score</div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-3">{model.description}</p>
                <div className="space-y-1 text-xs text-gray-600">
                  {model.best_for && (
                    <p><span className="font-medium">Best for:</span> {model.best_for}</p>
                  )}
                  {model.pricing && (
                    <p><span className="font-medium">Cost:</span> ${((model.pricing.input + model.pricing.output) / 2).toFixed(2)}/M tokens avg</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h5 className="text-sm font-semibold text-gray-900 mb-2">Score Breakdown</h5>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-600">
          <div>
            <span className="font-medium">Context Window:</span> 0-30 points (larger is better)
          </div>
          <div>
            <span className="font-medium">Pricing:</span> 0-30 points (lower is better)
          </div>
          <div>
            <span className="font-medium">Capabilities:</span> 0-40 points (more features is better)
          </div>
        </div>
      </div>
    </div>
  );
};
