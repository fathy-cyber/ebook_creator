import React, { useState, useEffect } from 'react';
import { Calculator, DollarSign, Info } from 'lucide-react';
import { mockProviders, mockModels } from '../../lib/mockData/aiProviderMockData';

interface CostEstimate {
  inputCost: number;
  outputCost: number;
  totalCost: number;
  requestsPerMonth: number;
  monthlyCost: number;
}

export const CostCalculator: React.FC = () => {
  const [selectedProvider, setSelectedProvider] = useState<string>('openai');
  const [selectedModel, setSelectedModel] = useState<string>('gpt-4o-mini');
  const [inputTokens, setInputTokens] = useState<number>(1000);
  const [outputTokens, setOutputTokens] = useState<number>(500);
  const [requestsPerDay, setRequestsPerDay] = useState<number>(100);
  const [estimate, setEstimate] = useState<CostEstimate | null>(null);

  const availableModels = mockModels.filter(m => m.provider_id === selectedProvider);

  useEffect(() => {
    calculateCost();
  }, [selectedModel, inputTokens, outputTokens, requestsPerDay]);

  const calculateCost = () => {
    const model = mockModels.find(m => m.id === selectedModel);
    if (!model || !model.pricing) return;

    const inputCost = (inputTokens / 1000000) * model.pricing.input;
    const outputCost = (outputTokens / 1000000) * model.pricing.output;
    const totalCost = inputCost + outputCost;
    const requestsPerMonth = requestsPerDay * 30;
    const monthlyCost = totalCost * requestsPerDay * 30;

    setEstimate({
      inputCost,
      outputCost,
      totalCost,
      requestsPerMonth,
      monthlyCost,
    });
  };

  const selectedModelData = mockModels.find(m => m.id === selectedModel);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Calculator className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Cost Calculator</h3>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Demo Calculator</p>
            <p className="text-blue-700">
              Estimates are based on current pricing as of November 2025. Actual costs may vary based on usage patterns and provider updates.
            </p>
          </div>
        </div>
      </div>

      {/* Provider and Model Selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            AI Provider
          </label>
          <select
            value={selectedProvider}
            onChange={(e) => {
              setSelectedProvider(e.target.value);
              const firstModel = mockModels.find(m => m.provider_id === e.target.value);
              if (firstModel) setSelectedModel(firstModel.id);
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {mockProviders.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Model
          </label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {availableModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} {model.pricing && `- $${model.pricing.input}/M input, $${model.pricing.output}/M output`}
              </option>
            ))}
          </select>
        </div>

        {selectedModelData && (
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-600 mb-1">Model Details</p>
            <p className="text-sm text-gray-900">{selectedModelData.description}</p>
            {selectedModelData.context_window && (
              <p className="text-xs text-gray-600 mt-2">
                Context Window: {selectedModelData.context_window.toLocaleString()} tokens
              </p>
            )}
          </div>
        )}
      </div>

      {/* Usage Inputs */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h4 className="text-base font-semibold text-gray-900">Usage Parameters</h4>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Input Tokens per Request: {inputTokens.toLocaleString()}
          </label>
          <input
            type="range"
            min="100"
            max="10000"
            step="100"
            value={inputTokens}
            onChange={(e) => setInputTokens(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>100</span>
            <span>10,000</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Output Tokens per Request: {outputTokens.toLocaleString()}
          </label>
          <input
            type="range"
            min="50"
            max="5000"
            step="50"
            value={outputTokens}
            onChange={(e) => setOutputTokens(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>50</span>
            <span>5,000</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Requests per Day: {requestsPerDay.toLocaleString()}
          </label>
          <input
            type="range"
            min="10"
            max="1000"
            step="10"
            value={requestsPerDay}
            onChange={(e) => setRequestsPerDay(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>10</span>
            <span>1,000</span>
          </div>
        </div>
      </div>

      {/* Cost Estimate */}
      {estimate && (
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 text-white space-y-4">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            <h4 className="text-lg font-semibold">Cost Estimate</h4>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-sm text-blue-100 mb-1">Per Request</p>
              <p className="text-2xl font-bold">${estimate.totalCost.toFixed(6)}</p>
            </div>

            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-sm text-blue-100 mb-1">Per Day</p>
              <p className="text-2xl font-bold">${(estimate.totalCost * requestsPerDay).toFixed(2)}</p>
            </div>

            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-sm text-blue-100 mb-1">Per Month</p>
              <p className="text-2xl font-bold">${estimate.monthlyCost.toFixed(2)}</p>
            </div>

            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-sm text-blue-100 mb-1">Monthly Requests</p>
              <p className="text-2xl font-bold">{estimate.requestsPerMonth.toLocaleString()}</p>
            </div>
          </div>

          <div className="border-t border-white/20 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-blue-100">Input Cost ({inputTokens.toLocaleString()} tokens)</span>
              <span className="font-medium">${estimate.inputCost.toFixed(6)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-blue-100">Output Cost ({outputTokens.toLocaleString()} tokens)</span>
              <span className="font-medium">${estimate.outputCost.toFixed(6)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Cost Comparison */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-4">Cost Comparison (Same Usage)</h4>
        <div className="space-y-3">
          {mockModels
            .filter(m => m.pricing)
            .map((model) => {
              const inputCost = (inputTokens / 1000000) * (model.pricing?.input || 0);
              const outputCost = (outputTokens / 1000000) * (model.pricing?.output || 0);
              const totalCost = inputCost + outputCost;
              const monthlyCost = totalCost * requestsPerDay * 30;

              return (
                <div key={model.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{model.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{model.provider_id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">${monthlyCost.toFixed(2)}/mo</p>
                    <p className="text-xs text-gray-500">${totalCost.toFixed(6)}/request</p>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
