import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hlctfroafmntgtloubgr.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhsY3Rmcm9hZm1udGd0bG91YmdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzA2Nzg2MDIsImV4cCI6MjA0NjI1NDYwMn0.9JGXW_EE8lQvGQBD0l8kY5hK3YWwrHyYKSQ5LSJeV5Y';

// Create Supabase client with options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  global: {
    headers: {
      'x-application-name': 'proebook-creator'
    }
  }
});

// Backend availability cache
let backendStatus: { available: boolean; lastCheck: number } | null = null;
const CACHE_DURATION = 60000; // 1 minute

// Check if backend is available with caching
export async function isBackendAvailable(): Promise<boolean> {
  // Return cached result if recent
  if (backendStatus && Date.now() - backendStatus.lastCheck < CACHE_DURATION) {
    return backendStatus.available;
  }

  try {
    // Try a simple query with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const { error } = await supabase
      .from('projects')
      .select('count')
      .limit(1)
      .abortSignal(controller.signal);

    clearTimeout(timeoutId);

    const available = !error;
    backendStatus = { available, lastCheck: Date.now() };
    
    if (!available) {
      console.warn('[Supabase] Backend unavailable, using localStorage fallback');
    }
    
    return available;
  } catch (err) {
    console.warn('[Supabase] Backend check failed:', err);
    backendStatus = { available: false, lastCheck: Date.now() };
    return false;
  }
}

// Force refresh backend status
export function refreshBackendStatus(): void {
  backendStatus = null;
}

// Get backend status without making new request
export function getBackendStatus(): boolean | null {
  return backendStatus?.available ?? null;
}
