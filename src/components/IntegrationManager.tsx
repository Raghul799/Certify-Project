import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Plug,
  Plus,
  Settings,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Trash2,
  Clock,
  Globe,
  Database,
  Shield,
  Zap,
  BookOpen,
  Users,
  Building2
} from 'lucide-react';

import { useIntegrations } from '../hooks/useAPI';
import { ExternalIntegration, IntegrationType } from '../lib/apiService';
import VerifyNestAPI from '../lib/apiService';

interface IntegrationManagerProps {
  client?: VerifyNestAPI;
  className?: string;
}

export const IntegrationManager: React.FC<IntegrationManagerProps> = ({ client, className }) => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedType, setSelectedType] = useState<IntegrationType>('custom_api');
  const [integrationName, setIntegrationName] = useState('');
  const [configuration, setConfiguration] = useState<Record<string, any>>({});
  const [syncStatus, setSyncStatus] = useState<Record<string, any>>({});

  const {
    integrations,
    isLoading,
    error,
    createIntegration,
    syncIntegration,
    toggleIntegration
  } = useIntegrations(client);

  const integrationTypes = [
    {
      value: 'lms_moodle' as IntegrationType,
      label: 'Moodle LMS',
      description: 'Learning Management System integration',
      icon: <BookOpen className="h-5 w-5" />,
      category: 'LMS',
      fields: [
        { key: 'base_url', label: 'Moodle Base URL', type: 'url', required: true },
        { key: 'token', label: 'Web Service Token', type: 'password', required: true },
        { key: 'sync_frequency', label: 'Sync Frequency (hours)', type: 'number', default: 24 }
      ]
    },
    {
      value: 'lms_canvas' as IntegrationType,
      label: 'Canvas LMS',
      description: 'Canvas Learning Management System',
      icon: <BookOpen className="h-5 w-5" />,
      category: 'LMS',
      fields: [
        { key: 'domain', label: 'Canvas Domain', type: 'text', required: true },
        { key: 'api_key', label: 'API Key', type: 'password', required: true },
        { key: 'account_id', label: 'Account ID', type: 'text', required: true }
      ]
    },
    {
      value: 'lms_blackboard' as IntegrationType,
      label: 'Blackboard Learn',
      description: 'Blackboard Learning Management System',
      icon: <BookOpen className="h-5 w-5" />,
      category: 'LMS',
      fields: [
        { key: 'base_url', label: 'Blackboard URL', type: 'url', required: true },
        { key: 'client_id', label: 'Client ID', type: 'text', required: true },
        { key: 'client_secret', label: 'Client Secret', type: 'password', required: true }
      ]
    },
    {
      value: 'hr_workday' as IntegrationType,
      label: 'Workday HCM',
      description: 'Human Capital Management system',
      icon: <Users className="h-5 w-5" />,
      category: 'HR',
      fields: [
        { key: 'tenant_url', label: 'Tenant URL', type: 'url', required: true },
        { key: 'username', label: 'Username', type: 'text', required: true },
        { key: 'password', label: 'Password', type: 'password', required: true }
      ]
    },
    {
      value: 'crm_salesforce' as IntegrationType,
      label: 'Salesforce CRM',
      description: 'Customer Relationship Management',
      icon: <Building2 className="h-5 w-5" />,
      category: 'CRM',
      fields: [
        { key: 'instance_url', label: 'Instance URL', type: 'url', required: true },
        { key: 'client_id', label: 'Consumer Key', type: 'text', required: true },
        { key: 'client_secret', label: 'Consumer Secret', type: 'password', required: true },
        { key: 'username', label: 'Username', type: 'text', required: true },
        { key: 'password', label: 'Password', type: 'password', required: true }
      ]
    },
    {
      value: 'document_sharepoint' as IntegrationType,
      label: 'SharePoint',
      description: 'Microsoft SharePoint document management',
      icon: <Database className="h-5 w-5" />,
      category: 'Document',
      fields: [
        { key: 'site_url', label: 'SharePoint Site URL', type: 'url', required: true },
        { key: 'client_id', label: 'Client ID', type: 'text', required: true },
        { key: 'client_secret', label: 'Client Secret', type: 'password', required: true }
      ]
    },
    {
      value: 'blockchain_ethereum' as IntegrationType,
      label: 'Ethereum Blockchain',
      description: 'Ethereum network integration',
      icon: <Shield className="h-5 w-5" />,
      category: 'Blockchain',
      fields: [
        { key: 'rpc_url', label: 'RPC URL', type: 'url', required: true },
        { key: 'contract_address', label: 'Contract Address', type: 'text', required: true },
        { key: 'private_key', label: 'Private Key', type: 'password', required: true }
      ]
    },
    {
      value: 'custom_api' as IntegrationType,
      label: 'Custom API',
      description: 'Custom REST API integration',
      icon: <Plug className="h-5 w-5" />,
      category: 'Custom',
      fields: [
        { key: 'base_url', label: 'API Base URL', type: 'url', required: true },
        { key: 'auth_type', label: 'Authentication Type', type: 'select', options: ['bearer', 'basic', 'api_key'], required: true },
        { key: 'auth_value', label: 'Authentication Value', type: 'password', required: true },
        { key: 'headers', label: 'Custom Headers (JSON)', type: 'textarea', placeholder: '{"X-Custom-Header": "value"}' }
      ]
    }
  ];

  const selectedIntegrationType = integrationTypes.find(type => type.value === selectedType);

  const handleCreateIntegration = useCallback(async () => {
    if (!integrationName.trim() || !selectedType) {
      return;
    }

    // Validate required fields
    const requiredFields = selectedIntegrationType?.fields.filter(field => field.required) || [];
    for (const field of requiredFields) {
      if (!configuration[field.key]) {
        alert(`${field.label} is required`);
        return;
      }
    }

    const newIntegration = await createIntegration({
      name: integrationName.trim(),
      type: selectedType,
      configuration
    });

    if (newIntegration) {
      setIntegrationName('');
      setConfiguration({});
      setShowCreateDialog(false);
    }
  }, [integrationName, selectedType, configuration, selectedIntegrationType, createIntegration]);

  const handleSyncIntegration = useCallback(async (integrationId: string) => {
    setSyncStatus(prev => ({ ...prev, [integrationId]: { syncing: true } }));
    
    const success = await syncIntegration(integrationId);
    setSyncStatus(prev => ({
      ...prev,
      [integrationId]: {
        syncing: false,
        success,
        timestamp: new Date().toISOString()
      }
    }));
  }, [syncIntegration]);

  const handleConfigurationChange = useCallback((key: string, value: any) => {
    setConfiguration(prev => ({ ...prev, [key]: value }));
  }, []);

  const getIntegrationIcon = (type: IntegrationType) => {
    const integType = integrationTypes.find(t => t.value === type);
    return integType?.icon || <Plug className="h-5 w-5" />;
  };

  const getStatusIcon = (integration: ExternalIntegration) => {
    if (!integration.active) {
      return <XCircle className="h-4 w-4 text-gray-400" />;
    }
    
    if (integration.last_sync) {
      const lastSync = new Date(integration.last_sync);
      const now = new Date();
      const hoursSinceSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceSync > 48) {
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      }
    }
    
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
              <Plug className="h-5 w-5" />
              <CardTitle>External Integrations</CardTitle>
              <Badge variant="secondary">{integrations.length}</Badge>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Integration
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Integration</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="integrationName">Integration Name</Label>
                    <Input
                      id="integrationName"
                      placeholder="e.g., University Moodle System"
                      value={integrationName}
                      onChange={(e) => setIntegrationName(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="integrationType">Integration Type</Label>
                    <Select value={selectedType} onValueChange={(value: IntegrationType) => {
                      setSelectedType(value);
                      setConfiguration({});
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select integration type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(
                          integrationTypes.reduce((acc, type) => {
                            if (!acc[type.category]) acc[type.category] = [];
                            acc[type.category].push(type);
                            return acc;
                          }, {} as Record<string, typeof integrationTypes>)
                        ).map(([category, types]) => (
                          <div key={category}>
                            <div className="px-2 py-1 text-sm font-semibold text-gray-600">
                              {category}
                            </div>
                            {types.map(type => (
                              <SelectItem key={type.value} value={type.value}>
                                <div className="flex items-center space-x-2">
                                  {type.icon}
                                  <div>
                                    <div className="font-medium">{type.label}</div>
                                    <div className="text-xs text-gray-500">{type.description}</div>
                                  </div>
                                </div>
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedIntegrationType && (
                    <div>
                      <Label>Configuration</Label>
                      <div className="mt-2 space-y-4">
                        {selectedIntegrationType.fields.map(field => (
                          <div key={field.key}>
                            <Label htmlFor={field.key}>
                              {field.label}
                              {field.required && <span className="text-red-500 ml-1">*</span>}
                            </Label>
                            
                            {field.type === 'select' ? (
                              <Select
                                value={configuration[field.key] || ''}
                                onValueChange={(value) => handleConfigurationChange(field.key, value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                                </SelectTrigger>
                                <SelectContent>
                                  {field.options?.map(option => (
                                    <SelectItem key={option} value={option}>
                                      {option.replace('_', ' ').toUpperCase()}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : field.type === 'textarea' ? (
                              <Textarea
                                id={field.key}
                                placeholder={field.placeholder}
                                value={configuration[field.key] || ''}
                                onChange={(e) => handleConfigurationChange(field.key, e.target.value)}
                                rows={3}
                              />
                            ) : (
                              <Input
                                id={field.key}
                                type={field.type}
                                placeholder={field.placeholder}
                                value={configuration[field.key] || field.default || ''}
                                onChange={(e) => handleConfigurationChange(field.key, e.target.value)}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      All configuration data is encrypted and stored securely. Test your connection before saving.
                    </AlertDescription>
                  </Alert>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateIntegration}
                      disabled={!integrationName.trim() || !selectedType || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        'Create Integration'
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {isLoading && integrations.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              <span>Loading integrations...</span>
            </div>
          ) : integrations.length === 0 ? (
            <div className="text-center py-8">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Plug className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No Integrations</h3>
              <p className="text-sm text-gray-500 mt-2">
                Connect external systems to automate certificate management and verification.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {integrations.map(integration => {
                const syncResult = syncStatus[integration.id];
                const integrationType = integrationTypes.find(t => t.value === integration.type);
                
                return (
                  <Card key={integration.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {getIntegrationIcon(integration.type)}
                          <div>
                            <h4 className="font-medium">{integration.name}</h4>
                            <p className="text-sm text-gray-600">{integrationType?.label}</p>
                          </div>
                        </div>
                        {getStatusIcon(integration)}
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <Badge variant={integration.active ? 'default' : 'secondary'}>
                            {integration.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Last Sync:</span>
                          <span>{formatDate(integration.last_sync)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Syncs:</span>
                          <span>{integration.sync_count}</span>
                        </div>
                      </div>

                      {syncResult && (
                        <div className="mb-4">
                          <div className="flex items-center space-x-2 text-sm">
                            {syncResult.syncing ? (
                              <>
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                <span>Syncing...</span>
                              </>
                            ) : (
                              <>
                                {syncResult.success ? (
                                  <CheckCircle className="h-3 w-3 text-green-500" />
                                ) : (
                                  <XCircle className="h-3 w-3 text-red-500" />
                                )}
                                <span>
                                  Sync {syncResult.success ? 'completed' : 'failed'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <Switch
                            checked={integration.active}
                            onCheckedChange={(checked) => toggleIntegration(integration.id, checked)}
                          />
                          <span className="text-sm text-gray-600">
                            {integration.active ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSyncIntegration(integration.id)}
                            disabled={isLoading || syncResult?.syncing}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};