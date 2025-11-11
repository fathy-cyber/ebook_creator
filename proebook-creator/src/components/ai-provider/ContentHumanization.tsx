import React, { useState } from 'react';
import { Wand2, RefreshCw, Copy, Check } from 'lucide-react';
import { aiProviderDemoService } from '../../lib/aiProviderDemoService';
import { mockHumanizationTemplates } from '../../lib/mockData/aiProviderMockData';

const demoService = aiProviderDemoService;

interface HumanizationResult {
  original: string;
  humanized: string;
  statistics: {
    originalLength: number;
    humanizedLength: number;
    readabilityScore: number;
    sentenceVariation: number;
    vocabularyDiversity: number;
  };
}

export const ContentHumanization: React.FC = () => {
  const [inputText, setInputText] = useState<string>('');
  const [selectedTone, setSelectedTone] = useState<string>('balanced');
  const [selectedMode, setSelectedMode] = useState<string>('balanced');
  const [result, setResult] = useState<HumanizationResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedOriginal, setCopiedOriginal] = useState(false);
  const [copiedHumanized, setCopiedHumanized] = useState(false);

  const tones = [
    { id: 'formal', name: 'Formal', description: 'Professional and structured' },
    { id: 'casual', name: 'Casual', description: 'Friendly and conversational' },
    { id: 'academic', name: 'Academic', description: 'Scholarly and precise' },
    { id: 'creative', name: 'Creative', description: 'Expressive and imaginative' },
    { id: 'business', name: 'Business', description: 'Clear and action-oriented' },
  ];

  const modes = [
    { id: 'light', name: 'Light', description: 'Subtle improvements' },
    { id: 'balanced', name: 'Balanced', description: 'Moderate transformation' },
    { id: 'heavy', name: 'Heavy', description: 'Significant rewriting' },
  ];

  const handleHumanize = async () => {
    if (!inputText.trim()) return;

    setIsProcessing(true);
    try {
      const humanizedResult = await demoService.humanizeContent(
        inputText,
        selectedTone,
        selectedMode
      );
      setResult(humanizedResult);
    } catch (error) {
      console.error('Humanization failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async (text: string, type: 'original' | 'humanized') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'original') {
        setCopiedOriginal(true);
        setTimeout(() => setCopiedOriginal(false), 2000);
      } else {
        setCopiedHumanized(true);
        setTimeout(() => setCopiedHumanized(false), 2000);
      }
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const loadExample = () => {
    setInputText(
      'Artificial intelligence has revolutionized the way we process information and make decisions. ' +
      'Machine learning algorithms can analyze vast amounts of data in seconds, identifying patterns ' +
      'that would take humans years to discover. This technology has applications in healthcare, finance, ' +
      'transportation, and many other industries. As AI continues to evolve, it will undoubtedly play ' +
      'an increasingly important role in shaping our future.'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Wand2 className="w-6 h-6 text-purple-600" />
        <h3 className="text-lg font-semibold text-gray-900">Content Humanization</h3>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <p className="text-sm text-purple-900">
          Transform AI-generated content into natural, human-like text. Adjust tone and intensity to match your needs.
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">
            Input Text
          </label>
          <button
            onClick={loadExample}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Load Example
          </button>
        </div>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste your AI-generated content here..."
          rows={6}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
        />
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{inputText.length} characters</span>
          <span>{inputText.split(/\s+/).filter(w => w.length > 0).length} words</span>
        </div>
      </div>

      {/* Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tone Selection */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <label className="text-sm font-medium text-gray-700 mb-3 block">
            Tone
          </label>
          <div className="space-y-2">
            {tones.map((tone) => (
              <button
                key={tone.id}
                onClick={() => setSelectedTone(tone.id)}
                className={`w-full px-4 py-3 rounded-lg text-left transition-colors ${
                  selectedTone === tone.id
                    ? 'bg-purple-100 border-2 border-purple-600'
                    : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                }`}
              >
                <div className="font-medium text-gray-900">{tone.name}</div>
                <div className="text-xs text-gray-600">{tone.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Mode Selection */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <label className="text-sm font-medium text-gray-700 mb-3 block">
            Transformation Intensity
          </label>
          <div className="space-y-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setSelectedMode(mode.id)}
                className={`w-full px-4 py-3 rounded-lg text-left transition-colors ${
                  selectedMode === mode.id
                    ? 'bg-purple-100 border-2 border-purple-600'
                    : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                }`}
              >
                <div className="font-medium text-gray-900">{mode.name}</div>
                <div className="text-xs text-gray-600">{mode.description}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Humanize Button */}
      <button
        onClick={handleHumanize}
        disabled={!inputText.trim() || isProcessing}
        className="w-full bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Wand2 className="w-5 h-5" />
            Humanize Content
          </>
        )}
      </button>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Statistics */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="text-base font-semibold text-gray-900 mb-4">Transformation Statistics</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{result.statistics.readabilityScore}</div>
                <div className="text-xs text-gray-600 mt-1">Readability Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{result.statistics.sentenceVariation}%</div>
                <div className="text-xs text-gray-600 mt-1">Sentence Variation</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{result.statistics.vocabularyDiversity}%</div>
                <div className="text-xs text-gray-600 mt-1">Vocabulary Diversity</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">{result.statistics.originalLength}</div>
                <div className="text-xs text-gray-600 mt-1">Original Length</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">{result.statistics.humanizedLength}</div>
                <div className="text-xs text-gray-600 mt-1">Humanized Length</div>
              </div>
            </div>
          </div>

          {/* Before/After Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Original */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-medium text-gray-900">Original Text</h5>
                <button
                  onClick={() => handleCopy(result.original, 'original')}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Copy original text"
                >
                  {copiedOriginal ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-600" />
                  )}
                </button>
              </div>
              <div className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto">
                {result.original}
              </div>
            </div>

            {/* Humanized */}
            <div className="bg-white border border-purple-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-medium text-gray-900">Humanized Text</h5>
                <button
                  onClick={() => handleCopy(result.humanized, 'humanized')}
                  className="p-2 hover:bg-purple-100 rounded-lg transition-colors"
                  title="Copy humanized text"
                >
                  {copiedHumanized ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-purple-600" />
                  )}
                </button>
              </div>
              <div className="text-sm text-gray-700 whitespace-pre-wrap bg-purple-50 p-4 rounded-lg max-h-64 overflow-y-auto">
                {result.humanized}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Available Templates */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-4">Available Transformation Templates</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {mockHumanizationTemplates.map((template) => (
            <div key={template.id} className="border border-gray-200 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-1">{template.display_name}</h5>
              <p className="text-xs text-gray-600 mb-2">{template.description || ''}</p>
              <div className="flex flex-wrap gap-1">
                {template.style_modifiers && Object.keys(template.style_modifiers).map((key, idx) => (
                  <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                    {key}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
