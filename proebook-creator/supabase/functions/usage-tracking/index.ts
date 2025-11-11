// AI Provider Management System - Usage Tracking Edge Function
// File: supabase/functions/usage-tracking/index.ts
// Purpose: Log and track API usage for analytics and cost monitoring

Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');

  if (!serviceRoleKey || !supabaseUrl) {
    return new Response(JSON.stringify({
      error: { code: 'CONFIG_ERROR', message: 'Supabase configuration missing' }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  try {
    if (req.method === 'POST') {
      return await logUsage(req, supabaseUrl, serviceRoleKey, corsHeaders);
    } else if (req.method === 'GET') {
      return await getUsageStats(req, supabaseUrl, serviceRoleKey, corsHeaders);
    }
  } catch (error) {
    console.error('Usage tracking error:', error);
    return new Response(JSON.stringify({
      error: {
        code: 'TRACKING_ERROR',
        message: error.message
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Log API usage
async function logUsage(req: Request, supabaseUrl: string, serviceRoleKey: string, corsHeaders: any) {
  const {
    userId,
    providerId,
    modelId,
    requestType,
    inputTokens,
    outputTokens,
    latencyMs,
    status,
    errorMessage,
    metadata
  } = await req.json();

  if (!userId || !providerId || !modelId || !requestType) {
    throw new Error('userId, providerId, modelId, and requestType are required');
  }

  const totalTokens = (inputTokens || 0) + (outputTokens || 0);
  
  // Calculate estimated cost
  const estimatedCost = await calculateCost(
    providerId,
    modelId,
    inputTokens || 0,
    outputTokens || 0,
    supabaseUrl,
    serviceRoleKey
  );

  // Insert usage log
  const insertResponse = await fetch(`${supabaseUrl}/rest/v1/ai_usage_logs`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${serviceRoleKey}`,
      'apikey': serviceRoleKey,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: JSON.stringify({
      user_id: userId,
      provider_id: providerId,
      model_id: modelId,
      request_type: requestType,
      input_tokens: inputTokens || 0,
      output_tokens: outputTokens || 0,
      total_tokens: totalTokens,
      estimated_cost: estimatedCost,
      latency_ms: latencyMs || 0,
      status: status || 'success',
      error_message: errorMessage || null,
      request_metadata: metadata || {}
    })
  });

  if (!insertResponse.ok) {
    const errorText = await insertResponse.text();
    throw new Error(`Failed to log usage: ${errorText}`);
  }

  const logData = await insertResponse.json();

  return new Response(JSON.stringify({
    data: {
      logged: true,
      usage_id: logData[0]?.id,
      estimated_cost: estimatedCost,
      total_tokens: totalTokens
    }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

// Get usage statistics
async function getUsageStats(req: Request, supabaseUrl: string, serviceRoleKey: string, corsHeaders: any) {
  const url = new URL(req.url);
  const userId = url.searchParams.get('userId');
  const timeRange = url.searchParams.get('timeRange') || '7d'; // 7d, 30d, 90d, all

  if (!userId) {
    throw new Error('userId is required');
  }

  // Calculate date range
  const now = new Date();
  let startDate: Date | null = null;

  switch (timeRange) {
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = null; // All time
  }

  // Build query
  let query = `user_id=eq.${userId}`;
  if (startDate) {
    query += `&created_at=gte.${startDate.toISOString()}`;
  }

  // Fetch usage logs
  const response = await fetch(
    `${supabaseUrl}/rest/v1/ai_usage_logs?${query}&select=*&order=created_at.desc`,
    {
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': serviceRoleKey
      }
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch usage stats: ${errorText}`);
  }

  const logs = await response.json();

  // Calculate statistics
  const stats = calculateStatistics(logs);

  return new Response(JSON.stringify({
    data: {
      time_range: timeRange,
      total_requests: logs.length,
      statistics: stats,
      recent_logs: logs.slice(0, 10) // Return 10 most recent logs
    }
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

// Calculate cost based on model pricing
async function calculateCost(
  providerId: string,
  modelId: string,
  inputTokens: number,
  outputTokens: number,
  supabaseUrl: string,
  serviceRoleKey: string
): Promise<number> {
  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/ai_models?provider_id=eq.${providerId}&id=eq.${modelId}&select=cost_per_1k_input_tokens,cost_per_1k_output_tokens`,
      {
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey
        }
      }
    );

    if (!response.ok) {
      return 0;
    }

    const models = await response.json();
    if (models.length === 0) {
      return 0;
    }

    const model = models[0];
    const inputCost = (inputTokens / 1000) * (model.cost_per_1k_input_tokens || 0);
    const outputCost = (outputTokens / 1000) * (model.cost_per_1k_output_tokens || 0);
    
    return inputCost + outputCost;
  } catch (error) {
    console.error('Cost calculation error:', error);
    return 0;
  }
}

// Calculate usage statistics
function calculateStatistics(logs: any[]) {
  if (logs.length === 0) {
    return {
      total_cost: 0,
      total_tokens: 0,
      total_input_tokens: 0,
      total_output_tokens: 0,
      average_latency_ms: 0,
      success_rate: 0,
      by_provider: {},
      by_request_type: {}
    };
  }

  const totalCost = logs.reduce((sum, log) => sum + (parseFloat(log.estimated_cost) || 0), 0);
  const totalTokens = logs.reduce((sum, log) => sum + (log.total_tokens || 0), 0);
  const totalInputTokens = logs.reduce((sum, log) => sum + (log.input_tokens || 0), 0);
  const totalOutputTokens = logs.reduce((sum, log) => sum + (log.output_tokens || 0), 0);
  const totalLatency = logs.reduce((sum, log) => sum + (log.latency_ms || 0), 0);
  const successCount = logs.filter(log => log.status === 'success').length;

  const byProvider: any = {};
  const byRequestType: any = {};

  logs.forEach(log => {
    // Group by provider
    if (!byProvider[log.provider_id]) {
      byProvider[log.provider_id] = {
        count: 0,
        cost: 0,
        tokens: 0
      };
    }
    byProvider[log.provider_id].count++;
    byProvider[log.provider_id].cost += parseFloat(log.estimated_cost) || 0;
    byProvider[log.provider_id].tokens += log.total_tokens || 0;

    // Group by request type
    if (!byRequestType[log.request_type]) {
      byRequestType[log.request_type] = {
        count: 0,
        cost: 0,
        tokens: 0
      };
    }
    byRequestType[log.request_type].count++;
    byRequestType[log.request_type].cost += parseFloat(log.estimated_cost) || 0;
    byRequestType[log.request_type].tokens += log.total_tokens || 0;
  });

  return {
    total_cost: totalCost.toFixed(4),
    total_tokens: totalTokens,
    total_input_tokens: totalInputTokens,
    total_output_tokens: totalOutputTokens,
    average_latency_ms: Math.round(totalLatency / logs.length),
    success_rate: ((successCount / logs.length) * 100).toFixed(1),
    by_provider: byProvider,
    by_request_type: byRequestType
  };
}
