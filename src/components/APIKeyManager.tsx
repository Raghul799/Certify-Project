import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Checkbox } from './ui/checkbox';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import {
  Key,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Settings,
  TrendingUp,
  Activity,
  Clock,
  Shield,
  Globe,
  Zap,
  Code,
  BookOpen,
  ExternalLink
} from 'lucide-react';

import { useApiKeys, useApiClient } from '../hooks/useAPI';
import { ApiKey, ApiPermission, RateLimitConfig } from '../lib/apiService';

interface APIKeyManagerProps {
  className?: string;
}

export const APIKeyManager: React.FC<APIKeyManagerProps> = ({ className }) => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<ApiPermission[]>([]);
  const [rateLimits, setRateLimits] = useState<RateLimitConfig>({
    requests_per_minute: 100,
    requests_per_hour: 1000,
    requests_per_day: 10000,
    burst_limit: 10
  });

  const {
    apiKeys,
    isLoading,
    error,
    createApiKey,
    revokeApiKey,
    updateApiKey
  } = useApiKeys();

  const availablePermissions: { value: ApiPermission; label: string; description: string }[] = [
    { value: 'certificates:read', label: 'Read Certificates', description: 'View certificate data and metadata' },
    { value: 'certificates:write', label: 'Write Certificates', description: 'Upload and modify certificates' },
    { value: 'certificates:verify', label: 'Verify Certificates', description: 'Perform certificate verification' },
    { value: 'institutions:read', label: 'Read Institutions', description: 'View institution information' },
    { value: 'institutions:write', label: 'Write Institutions', description: 'Add and modify institutions' },
    { value: 'search:perform', label: 'Perform Searches', description: 'Execute certificate and institution searches' },
    { value: 'webhooks:manage', label: 'Manage Webhooks', description: 'Create, update, and delete webhooks' },
    { value: 'analytics:read', label: 'Read Analytics', description: 'Access usage and performance analytics' },
    { value: 'blockchain:read', label: 'Read Blockchain', description: 'View blockchain verification records' },
    { value: 'fraud:detect', label: 'Fraud Detection', description: 'Access fraud detection capabilities' }
  ];

  const toggleKeyVisibility = useCallback((keyId: string) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(keyId)) {
        newSet.delete(keyId);
      } else {
        newSet.add(keyId);
      }
      return newSet;
    });
  }, []);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  }, []);

  const handleCreateKey = useCallback(async () => {
    if (!newKeyName.trim() || selectedPermissions.length === 0) {
      return;
    }

    const newKey = await createApiKey(newKeyName.trim(), selectedPermissions, rateLimits);
    if (newKey) {
      setNewKeyName('');
      setSelectedPermissions([]);
      setShowCreateDialog(false);
    }
  }, [newKeyName, selectedPermissions, rateLimits, createApiKey]);

  const handleRevokeKey = useCallback(async (keyId: string) => {
    if (confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      await revokeApiKey(keyId);
    }
  }, [revokeApiKey]);

  const handleTogglePermission = useCallback((permission: ApiPermission) => {
    setSelectedPermissions(prev => 
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    );
  }, []);

  const getStatusIcon = (active: boolean) => {
    return active ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const maskApiKey = (key: string, visible: boolean) => {
    if (visible) return key;
    const prefix = key.substring(0, 8);
    const suffix = key.substring(key.length - 4);
    return `${prefix}${'*'.repeat(20)}${suffix}`;
  };

  if (error) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Key className="h-5 w-5" />
              <CardTitle>API Keys</CardTitle>
              <Badge variant="secondary">{apiKeys.length}</Badge>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create API Key
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New API Key</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="keyName">Key Name</Label>
                    <Input
                      id="keyName"
                      placeholder="e.g., Production API Key"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label>Permissions</Label>
                    <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                      {availablePermissions.map(permission => (
                        <div key={permission.value} className="flex items-start space-x-2">
                          <Checkbox
                            id={permission.value}
                            checked={selectedPermissions.includes(permission.value)}
                            onCheckedChange={() => handleTogglePermission(permission.value)}
                          />
                          <div className="grid gap-1.5 leading-none">
                            <Label htmlFor={permission.value} className="font-medium">
                              {permission.label}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              {permission.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Rate Limits</Label>
                    <div className="mt-2 grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="perMinute" className="text-sm">Requests per minute</Label>
                        <Input
                          id="perMinute"
                          type="number"
                          value={rateLimits.requests_per_minute}
                          onChange={(e) => setRateLimits(prev => ({ 
                            ...prev, 
                            requests_per_minute: parseInt(e.target.value) || 0 
                          }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="perHour" className="text-sm">Requests per hour</Label>
                        <Input
                          id="perHour"
                          type="number"
                          value={rateLimits.requests_per_hour}
                          onChange={(e) => setRateLimits(prev => ({ 
                            ...prev, 
                            requests_per_hour: parseInt(e.target.value) || 0 
                          }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="perDay" className="text-sm">Requests per day</Label>
                        <Input
                          id="perDay"
                          type="number"
                          value={rateLimits.requests_per_day}
                          onChange={(e) => setRateLimits(prev => ({ 
                            ...prev, 
                            requests_per_day: parseInt(e.target.value) || 0 
                          }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="burstLimit" className="text-sm">Burst limit</Label>
                        <Input
                          id="burstLimit"
                          type="number"
                          value={rateLimits.burst_limit}
                          onChange={(e) => setRateLimits(prev => ({ 
                            ...prev, 
                            burst_limit: parseInt(e.target.value) || 0 
                          }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateKey}
                      disabled={!newKeyName.trim() || selectedPermissions.length === 0 || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        'Create Key'
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {isLoading && apiKeys.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              <span>Loading API keys...</span>
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="text-center py-8">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Key className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No API Keys</h3>
              <p className="text-sm text-gray-500 mt-2">
                Create your first API key to start integrating with VerifyNest.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {apiKeys.map(apiKey => (
                <Card key={apiKey.id} className="border">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium">{apiKey.name}</h4>
                          {getStatusIcon(apiKey.active)}
                          <Badge variant={apiKey.active ? 'default' : 'secondary'}>
                            {apiKey.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        
                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
                          <span>Created: {formatDate(apiKey.created_at)}</span>
                          {apiKey.last_used && (
                            <span>Last used: {formatDate(apiKey.last_used)}</span>
                          )}
                          <span>{apiKey.usage_count.toLocaleString()} requests</span>
                        </div>

                        <div className="mt-3">
                          <div className="flex items-center space-x-2">
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                              {maskApiKey(apiKey.key, visibleKeys.has(apiKey.id))}
                            </code>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleKeyVisibility(apiKey.id)}
                            >
                              {visibleKeys.has(apiKey.id) ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(apiKey.key)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="mt-3">
                          <h5 className="text-sm font-medium text-gray-700 mb-2">Permissions</h5>
                          <div className="flex flex-wrap gap-1">
                            {apiKey.permissions.map(permission => (
                              <Badge key={permission} variant="outline" className="text-xs">
                                {permission.replace(/[_:]/g, ' ')}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3">
                          <h5 className="text-sm font-medium text-gray-700 mb-2">Rate Limits</h5>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                            <div className="bg-gray-50 p-2 rounded">
                              <div className="font-medium">{apiKey.rate_limits.requests_per_minute}</div>
                              <div className="text-gray-600">per minute</div>
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                              <div className="font-medium">{apiKey.rate_limits.requests_per_hour}</div>
                              <div className="text-gray-600">per hour</div>
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                              <div className="font-medium">{apiKey.rate_limits.requests_per_day}</div>
                              <div className="text-gray-600">per day</div>
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                              <div className="font-medium">{apiKey.rate_limits.burst_limit}</div>
                              <div className="text-gray-600">burst</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateApiKey(apiKey.id, { active: !apiKey.active })}
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevokeKey(apiKey.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};