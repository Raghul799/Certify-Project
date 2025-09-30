import { useState, useEffect, useCallback } from 'react';
import VerifyNestAPI, { 
  ApiCredentials, 
  ApiKey, 
  ApiPermission, 
  WebhookEndpoint, 
  WebhookEventType,
  ExternalIntegration,
  IntegrationType,
  RateLimitConfig
} from '../lib/apiService';

// API Client Hook
export const useApiClient = (credentials?: ApiCredentials) => {
  const [client, setClient] = useState<VerifyNestAPI | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (credentials) {
      try {
        const apiClient = new VerifyNestAPI('https://api.verifynest.com', credentials);
        setClient(apiClient);
        setIsInitialized(true);
        setError('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize API client');
        setIsInitialized(false);
      }
    }
  }, [credentials]);

  return {
    client,
    isInitialized,
    error
  };
};

// API Keys Management Hook
export const useApiKeys = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loadApiKeys = useCallback(async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // Simulate API call to load API keys
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const mockApiKeys: ApiKey[] = [
        {
          id: 'key_001',
          key: 'vn_abcd1234efgh5678ijkl9012mnop3456',
          name: 'Production API Key',
          user_id: 'user_123',
          permissions: ['certificates:read', 'certificates:write', 'institutions:read'],
          rate_limits: {
            requests_per_minute: 100,
            requests_per_hour: 1000,
            requests_per_day: 10000,
            burst_limit: 10
          },
          active: true,
          created_at: '2024-01-15T10:30:00Z',
          last_used: '2024-03-20T14:45:00Z',
          usage_count: 1547
        },
        {
          id: 'key_002',
          key: 'vn_wxyz7890abcd1234efgh5678ijkl9012',
          name: 'Development API Key',
          user_id: 'user_123',
          permissions: ['certificates:read', 'search:perform'],
          rate_limits: {
            requests_per_minute: 50,
            requests_per_hour: 500,
            requests_per_day: 2000,
            burst_limit: 5
          },
          active: true,
          created_at: '2024-02-01T09:15:00Z',
          last_used: '2024-03-21T11:20:00Z',
          usage_count: 342
        }
      ];
      
      setApiKeys(mockApiKeys);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load API keys');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createApiKey = useCallback(async (
    name: string, 
    permissions: ApiPermission[], 
    rateLimits: RateLimitConfig
  ) => {
    setIsLoading(true);
    setError('');
    
    try {
      const newApiKey = VerifyNestAPI.generateApiKey(permissions, rateLimits);
      newApiKey.name = name;
      
      await new Promise(resolve => setTimeout(resolve, 300));
      setApiKeys(prev => [...prev, newApiKey]);
      
      return newApiKey;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create API key');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const revokeApiKey = useCallback(async (keyId: string) => {
    setIsLoading(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      setApiKeys(prev => prev.filter(key => key.id !== keyId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke API key');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateApiKey = useCallback(async (keyId: string, updates: Partial<ApiKey>) => {
    setIsLoading(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      setApiKeys(prev => prev.map(key => 
        key.id === keyId ? { ...key, ...updates } : key
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update API key');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApiKeys();
  }, [loadApiKeys]);

  return {
    apiKeys,
    isLoading,
    error,
    loadApiKeys,
    createApiKey,
    revokeApiKey,
    updateApiKey
  };
};

// Webhook Management Hook
export const useWebhooks = (client?: VerifyNestAPI) => {
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loadWebhooks = useCallback(async () => {
    if (!client) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.getWebhooks();
      if (response.success && response.data) {
        const data = response.data as any;
        setWebhooks(Array.isArray(data) ? data : data.webhooks || []);
      } else {
        setError(response.error || 'Failed to load webhooks');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load webhooks');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const createWebhook = useCallback(async (url: string, events: WebhookEventType[]) => {
    if (!client) return null;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.createWebhook(url, events);
      if (response.success && response.data) {
        const newWebhook = response.data;
        setWebhooks(prev => [...prev, newWebhook]);
        return newWebhook;
      } else {
        setError(response.error || 'Failed to create webhook');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create webhook');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const updateWebhook = useCallback(async (webhookId: string, updates: Partial<WebhookEndpoint>) => {
    if (!client) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.updateWebhook(webhookId, updates);
      if (response.success && response.data) {
        setWebhooks(prev => prev.map(webhook => 
          webhook.id === webhookId ? { ...webhook, ...response.data } : webhook
        ));
      } else {
        setError(response.error || 'Failed to update webhook');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update webhook');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const deleteWebhook = useCallback(async (webhookId: string) => {
    if (!client) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.deleteWebhook(webhookId);
      if (response.success) {
        setWebhooks(prev => prev.filter(webhook => webhook.id !== webhookId));
      } else {
        setError(response.error || 'Failed to delete webhook');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete webhook');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const testWebhook = useCallback(async (webhookId: string) => {
    if (!client) return false;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.testWebhook(webhookId);
      if (response.success) {
        return true;
      } else {
        setError(response.error || 'Webhook test failed');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to test webhook');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  useEffect(() => {
    if (client) {
      loadWebhooks();
    }
  }, [client, loadWebhooks]);

  return {
    webhooks,
    isLoading,
    error,
    loadWebhooks,
    createWebhook,
    updateWebhook,
    deleteWebhook,
    testWebhook
  };
};

// External Integrations Hook
export const useIntegrations = (client?: VerifyNestAPI) => {
  const [integrations, setIntegrations] = useState<ExternalIntegration[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loadIntegrations = useCallback(async () => {
    if (!client) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.getIntegrations();
      if (response.success && response.data) {
        setIntegrations(response.data);
      } else {
        setError(response.error || 'Failed to load integrations');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load integrations');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const createIntegration = useCallback(async (integrationData: {
    name: string;
    type: IntegrationType;
    configuration: Record<string, any>;
  }) => {
    if (!client) return null;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.createIntegration({
        ...integrationData,
        active: true,
        user_id: 'current_user',
        sync_count: 0
      });
      
      if (response.success && response.data) {
        const newIntegration = response.data;
        setIntegrations(prev => [...prev, newIntegration]);
        return newIntegration;
      } else {
        setError(response.error || 'Failed to create integration');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create integration');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const syncIntegration = useCallback(async (integrationId: string) => {
    if (!client) return false;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await client.syncIntegration(integrationId);
      if (response.success) {
        // Update last sync time
        setIntegrations(prev => prev.map(integration => 
          integration.id === integrationId 
            ? { ...integration, last_sync: new Date().toISOString(), sync_count: integration.sync_count + 1 }
            : integration
        ));
        return true;
      } else {
        setError(response.error || 'Integration sync failed');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync integration');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const toggleIntegration = useCallback(async (integrationId: string, active: boolean) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === integrationId 
        ? { ...integration, active, updated_at: new Date().toISOString() }
        : integration
    ));
  }, []);

  useEffect(() => {
    if (client) {
      loadIntegrations();
    }
  }, [client, loadIntegrations]);

  return {
    integrations,
    isLoading,
    error,
    loadIntegrations,
    createIntegration,
    syncIntegration,
    toggleIntegration
  };
};

// API Analytics Hook
export const useApiAnalytics = (client?: VerifyNestAPI) => {
  const [analytics, setAnalytics] = useState<any>({});
  const [usageStats, setUsageStats] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loadAnalytics = useCallback(async (timeframe: '1d' | '7d' | '30d' | '90d' = '7d') => {
    if (!client) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const [analyticsResponse, usageResponse] = await Promise.all([
        client.getAnalytics(timeframe),
        client.getUsageStats()
      ]);
      
      if (analyticsResponse.success && analyticsResponse.data) {
        setAnalytics(analyticsResponse.data);
      }
      
      if (usageResponse.success && usageResponse.data) {
        setUsageStats(usageResponse.data);
      }
      
      if (!analyticsResponse.success || !usageResponse.success) {
        setError('Failed to load some analytics data');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  useEffect(() => {
    if (client) {
      loadAnalytics();
    }
  }, [client, loadAnalytics]);

  return {
    analytics,
    usageStats,
    isLoading,
    error,
    loadAnalytics
  };
};

// API Response Hook for making direct API calls
export const useApiRequest = <T = any>() => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const makeRequest = useCallback(async (
    client: VerifyNestAPI,
    apiCall: (client: VerifyNestAPI) => Promise<any>
  ) => {
    setIsLoading(true);
    setError('');
    setData(null);
    
    try {
      const response = await apiCall(client);
      if (response.success) {
        setData(response.data);
      } else {
        setError(response.error || 'API request failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError('');
    setIsLoading(false);
  }, []);

  return {
    data,
    isLoading,
    error,
    makeRequest,
    reset
  };
};

// Batch Operations Hook
export const useBatchOperations = (client?: VerifyNestAPI) => {
  const [batchResults, setBatchResults] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string>('');

  const batchVerifyCertificates = useCallback(async (certificateIds: string[]) => {
    if (!client) return;
    
    setIsProcessing(true);
    setProgress(0);
    setError('');
    setBatchResults([]);
    
    try {
      const response = await client.bulkVerify(certificateIds);
      if (response.success && response.data) {
        setBatchResults(response.data);
        setProgress(100);
      } else {
        setError(response.error || 'Batch verification failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Batch operation failed');
    } finally {
      setIsProcessing(false);
    }
  }, [client]);

  const processBatchWithProgress = useCallback(async (
    items: any[],
    processor: (item: any) => Promise<any>
  ) => {
    setIsProcessing(true);
    setProgress(0);
    setError('');
    setBatchResults([]);
    
    const results = [];
    
    try {
      for (let i = 0; i < items.length; i++) {
        const result = await processor(items[i]);
        results.push(result);
        setProgress(((i + 1) / items.length) * 100);
        setBatchResults([...results]);
        
        // Small delay to prevent overwhelming the API
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Batch processing failed');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    batchResults,
    isProcessing,
    progress,
    error,
    batchVerifyCertificates,
    processBatchWithProgress
  };
};