import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { isBackendAvailable, refreshBackendStatus } from '../lib/supabase';

export const BackendStatusIndicator: React.FC = () => {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkStatus = async () => {
    setIsRefreshing(true);
    try {
      const available = await isBackendAvailable();
      setStatus(available ? 'online' : 'offline');
    } catch {
      setStatus('offline');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleRefresh = () => {
    refreshBackendStatus();
    checkStatus();
  };

  if (status === 'checking') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-md text-xs">
        <AlertCircle className="w-3 h-3 text-blue-600 animate-pulse" />
        <span className="text-blue-700">Checking backend...</span>
      </div>
    );
  }

  if (status === 'online') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-md text-xs">
        <CheckCircle className="w-3 h-3 text-green-600" />
        <span className="text-green-700">Backend online</span>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="ml-1 hover:bg-green-100 rounded p-0.5 transition-colors"
          title="Refresh status"
        >
          <RefreshCw className={`w-3 h-3 text-green-600 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-md text-xs">
      <XCircle className="w-3 h-3 text-amber-600" />
      <span className="text-amber-700">Using local storage</span>
      <button
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="ml-1 hover:bg-amber-100 rounded p-0.5 transition-colors"
        title="Retry connection"
      >
        <RefreshCw className={`w-3 h-3 text-amber-600 ${isRefreshing ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
};
