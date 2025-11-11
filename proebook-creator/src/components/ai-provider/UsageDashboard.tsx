import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, DollarSign, Zap } from 'lucide-react';
import { aiProviderDemoService } from '../../lib/aiProviderDemoService';

const demoService = aiProviderDemoService;

interface UsageStats {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  byProvider: {
    [key: string]: {
      requests: number;
      tokens: number;
      cost: number;
    };
  };
  byModel: {
    [key: string]: {
      requests: number;
      tokens: number;
      cost: number;
    };
  };
  recentActivity: Array<{
    timestamp: string;
    provider: string;
    model: string;
    tokens: number;
    cost: number;
  }>;
}

export const UsageDashboard: React.FC = () => {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [timeRange]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const usageStats = await demoService.getUsageStats(timeRange);
      setStats(usageStats);
    } catch (error) {
      console.error('Failed to load usage stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center text-gray-500 py-8">
        No usage data available yet
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Time Range Selector */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Usage Dashboard</h3>
        <div className="flex gap-2">
          {(['today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {range === 'today' ? 'Today' : range === 'week' ? 'This Week' : 'This Month'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalRequests.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Tokens</p>
              <p className="text-2xl font-bold text-gray-900">{(stats.totalTokens / 1000).toFixed(1)}K</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Cost</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalCost.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Cost/Request</p>
              <p className="text-2xl font-bold text-gray-900">${(stats.totalCost / stats.totalRequests).toFixed(3)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Usage by Provider */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-4">Usage by Provider</h4>
        <div className="space-y-4">
          {Object.entries(stats.byProvider).map(([provider, data]) => {
            const percentage = (data.requests / stats.totalRequests) * 100;
            return (
              <div key={provider}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 capitalize">{provider}</span>
                  <span className="text-sm text-gray-600">{data.requests} requests (${data.cost.toFixed(2)})</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      provider === 'openai' ? 'bg-green-600' :
                      provider === 'claude' ? 'bg-orange-600' :
                      'bg-blue-600'
                    }`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Models */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-4">Top Models</h4>
        <div className="space-y-3">
          {Object.entries(stats.byModel)
            .sort((a, b) => b[1].requests - a[1].requests)
            .slice(0, 5)
            .map(([model, data]) => (
              <div key={model} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{model}</p>
                  <p className="text-xs text-gray-500">{data.requests} requests • {(data.tokens / 1000).toFixed(1)}K tokens</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">${data.cost.toFixed(2)}</p>
              </div>
            ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-base font-semibold text-gray-900 mb-4">Recent Activity</h4>
        <div className="space-y-2">
          {stats.recentActivity.slice(0, 10).map((activity, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${
                  activity.provider === 'openai' ? 'bg-green-600' :
                  activity.provider === 'claude' ? 'bg-orange-600' :
                  'bg-blue-600'
                }`}></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{activity.model}</p>
                  <p className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">${activity.cost.toFixed(4)}</p>
                <p className="text-xs text-gray-500">{activity.tokens.toLocaleString()} tokens</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
