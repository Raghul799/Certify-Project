import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Alert, AlertDescription } from '../components/ui/alert';
import {
  Code,
  Key,
  Webhook,
  Plug,
  BarChart3,
  FileText,
  Shield,
  Zap,
  TrendingUp,
  Activity,
  Clock,
  Globe,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  BookOpen,
  ExternalLink,
  Copy,
  Download
} from 'lucide-react';

import { APIKeyManager } from '../components/APIKeyManager';
import { WebhookManager } from '../components/WebhookManager';
import { IntegrationManager } from '../components/IntegrationManager';
import { useApiClient, useApiAnalytics } from '../hooks/useAPI';
import VerifyNestAPI, { ApiCredentials } from '../lib/apiService';

const APIDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [credentials] = useState<ApiCredentials>({
    api_key: 'demo_api_key_12345',
    user_id: 'user_123'
  });

  const { client, isInitialized, error: clientError } = useApiClient(credentials);
  const { analytics, usageStats, isLoading, error: analyticsError } = useApiAnalytics(client);

  // Mock API stats for demo
  const apiStats = {
    totalRequests: 15847,
    successRate: 99.2,
    averageResponseTime: 245,
    activeIntegrations: 8,
    webhooksDelivered: 3425,
    lastUpdated: new Date().toISOString()
  };

  const recentActivity = [
    { type: 'api_request', message: 'Certificate verification completed', timestamp: '2 minutes ago', status: 'success' },
    { type: 'webhook', message: 'Webhook delivered to LMS system', timestamp: '5 minutes ago', status: 'success' },
    { type: 'integration', message: 'Canvas LMS sync completed', timestamp: '12 minutes ago', status: 'success' },
    { type: 'api_request', message: 'Bulk certificate upload', timestamp: '18 minutes ago', status: 'success' },
    { type: 'error', message: 'Rate limit exceeded on API key "prod-key"', timestamp: '25 minutes ago', status: 'warning' }
  ];

  const endpoints = [
    {
      method: 'GET',
      path: '/api/v1/certificates',
      description: 'Retrieve certificates with filtering and pagination',
      usage: 3542
    },
    {
      method: 'POST',
      path: '/api/v1/certificates',
      description: 'Upload and create new certificates',
      usage: 1247
    },
    {
      method: 'POST',
      path: '/api/v1/certificates/{id}/verify',
      description: 'Verify a specific certificate',
      usage: 2891
    },
    {
      method: 'GET',
      path: '/api/v1/institutions',
      description: 'Get institution information',
      usage: 856
    },
    {
      method: 'POST',
      path: '/api/v1/webhooks',
      description: 'Create new webhook endpoints',
      usage: 23
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'api_request':
        return <Code className="h-4 w-4 text-blue-500" />;
      case 'webhook':
        return <Webhook className="h-4 w-4 text-green-500" />;
      case 'integration':
        return <Plug className="h-4 w-4 text-purple-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">Success</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">Info</Badge>;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
              <Code className="h-8 w-8 text-blue-600" />
              <span>API & Integrations</span>
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Manage API access, webhooks, and external system integrations
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              Documentation
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              OpenAPI Spec
            </Button>
            <Button>
              <ExternalLink className="h-4 w-4 mr-2" />
              Developer Portal
            </Button>
          </div>
        </div>

        {/* Client Connection Status */}
        {clientError && (
          <Alert className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              API Client Error: {clientError}
            </AlertDescription>
          </Alert>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center space-x-2">
            <BarChart3 className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="flex items-center space-x-2">
            <Key className="h-4 w-4" />
            <span>API Keys</span>
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="flex items-center space-x-2">
            <Webhook className="h-4 w-4" />
            <span>Webhooks</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center space-x-2">
            <Plug className="h-4 w-4" />
            <span>Integrations</span>
          </TabsTrigger>
          <TabsTrigger value="documentation" className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>Docs</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Activity className="h-8 w-8 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-blue-600">
                  {apiStats.totalRequests.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Total API Requests</div>
                <div className="text-xs text-green-600 mt-1">+12% this month</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-green-600">
                  {apiStats.successRate}%
                </div>
                <div className="text-sm text-gray-600">Success Rate</div>
                <div className="text-xs text-green-600 mt-1">+0.3% improvement</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="text-3xl font-bold text-yellow-600">
                  {apiStats.averageResponseTime}ms
                </div>
                <div className="text-sm text-gray-600">Avg Response Time</div>
                <div className="text-xs text-green-600 mt-1">-15ms faster</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Plug className="h-8 w-8 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-purple-600">
                  {apiStats.activeIntegrations}
                </div>
                <div className="text-sm text-gray-600">Active Integrations</div>
                <div className="text-xs text-blue-600 mt-1">2 new this week</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Recent Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      {getActivityIcon(activity.type)}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.message}</p>
                        <p className="text-xs text-gray-500">{activity.timestamp}</p>
                      </div>
                      {getStatusBadge(activity.status)}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top API Endpoints */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Popular Endpoints</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {endpoints.map((endpoint, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant={endpoint.method === 'GET' ? 'default' : 'secondary'}
                            className={`text-xs ${
                              endpoint.method === 'GET' ? 'bg-blue-100 text-blue-800' :
                              endpoint.method === 'POST' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {endpoint.method}
                          </Badge>
                          <code className="text-sm font-mono">{endpoint.path}</code>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {endpoint.usage.toLocaleString()} calls
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">{endpoint.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="h-20 flex-col">
                  <Key className="h-6 w-6 mb-2" />
                  <span>Generate API Key</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Webhook className="h-6 w-6 mb-2" />
                  <span>Create Webhook</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <FileText className="h-6 w-6 mb-2" />
                  <span>View Documentation</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api-keys">
          <APIKeyManager />
        </TabsContent>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks">
          <WebhookManager client={client || undefined} />
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations">
          <IntegrationManager client={client || undefined} />
        </TabsContent>

        {/* Documentation Tab */}
        <TabsContent value="documentation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Documentation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Quick Start */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Quick Start</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium mb-2">1. Get your API Key</h4>
                    <p className="text-sm text-gray-600 mb-3">
                      Generate an API key from the API Keys tab with the required permissions.
                    </p>
                    
                    <h4 className="font-medium mb-2">2. Make your first request</h4>
                    <div className="bg-black text-green-400 p-3 rounded text-sm font-mono mb-2">
                      <div>curl -X GET https://api.verifynest.com/v1/certificates \</div>
                      <div>&nbsp;&nbsp;-H "Authorization: Bearer YOUR_API_KEY"</div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard('curl -X GET https://api.verifynest.com/v1/certificates \\\n  -H "Authorization: Bearer YOUR_API_KEY"')}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </Button>
                  </div>
                </div>

                {/* Authentication */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Authentication</h3>
                  <div className="prose prose-sm">
                    <p>
                      All API requests require authentication using an API key. Include your API key in the Authorization header:
                    </p>
                    <div className="bg-gray-100 p-2 rounded mt-2">
                      <code>Authorization: Bearer YOUR_API_KEY</code>
                    </div>
                  </div>
                </div>

                {/* Rate Limits */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Rate Limits</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="font-medium text-blue-900">Standard Plan</div>
                      <div className="text-sm text-blue-700">100 requests/minute</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="font-medium text-purple-900">Pro Plan</div>
                      <div className="text-sm text-purple-700">500 requests/minute</div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="font-medium text-orange-900">Enterprise</div>
                      <div className="text-sm text-orange-700">Custom limits</div>
                    </div>
                  </div>
                </div>

                {/* Error Codes */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Common Error Codes</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <code className="font-mono">400</code>
                      <span className="text-sm">Bad Request - Invalid request format</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <code className="font-mono">401</code>
                      <span className="text-sm">Unauthorized - Invalid or missing API key</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <code className="font-mono">429</code>
                      <span className="text-sm">Too Many Requests - Rate limit exceeded</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <code className="font-mono">500</code>
                      <span className="text-sm">Internal Server Error - Server error</span>
                    </div>
                  </div>
                </div>

                {/* SDKs */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">SDKs & Libraries</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="text-center p-4 border rounded-lg hover:bg-gray-50">
                      <div className="font-medium">JavaScript</div>
                      <div className="text-sm text-gray-600">npm install verifynest</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg hover:bg-gray-50">
                      <div className="font-medium">Python</div>
                      <div className="text-sm text-gray-600">pip install verifynest</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg hover:bg-gray-50">
                      <div className="font-medium">PHP</div>
                      <div className="text-sm text-gray-600">composer install verifynest</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg hover:bg-gray-50">
                      <div className="font-medium">Ruby</div>
                      <div className="text-sm text-gray-600">gem install verifynest</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default APIDashboard;