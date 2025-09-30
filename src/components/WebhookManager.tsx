import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import {
  Webhook,
  Plus,
  Trash2,
  Play,
  Pause,
  TestTube,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Clock,
  Activity,
  Settings,
  Copy,
  Eye
} from 'lucide-react';

import { useWebhooks } from '../hooks/useAPI';
import { WebhookEndpoint, WebhookEventType } from '../lib/apiService';
import VerifyNestAPI from '../lib/apiService';

interface WebhookManagerProps {
  client?: VerifyNestAPI;
  className?: string;
}

export const WebhookManager: React.FC<WebhookManagerProps> = ({ client, className }) => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<WebhookEventType[]>([]);
  const [testResults, setTestResults] = useState<Record<string, any>>({});

  const {
    webhooks,
    isLoading,
    error,
    createWebhook,
    updateWebhook,
    deleteWebhook,
    testWebhook
  } = useWebhooks(client);

  const availableEvents: { value: WebhookEventType; label: string; description: string }[] = [
    { 
      value: 'certificate.uploaded', 
      label: 'Certificate Uploaded', 
      description: 'Triggered when a new certificate is uploaded' 
    },
    { 
      value: 'certificate.verified', 
      label: 'Certificate Verified', 
      description: 'Triggered when certificate verification is completed' 
    },
    { 
      value: 'certificate.rejected', 
      label: 'Certificate Rejected', 
      description: 'Triggered when certificate verification fails' 
    },
    { 
      value: 'fraud.detected', 
      label: 'Fraud Detected', 
      description: 'Triggered when potential fraud is detected' 
    },
    { 
      value: 'institution.verified', 
      label: 'Institution Verified', 
      description: 'Triggered when an institution is verified' 
    },
    { 
      value: 'blockchain.recorded', 
      label: 'Blockchain Recorded', 
      description: 'Triggered when a certificate is recorded on blockchain' 
    },
    { 
      value: 'ocr.completed', 
      label: 'OCR Completed', 
      description: 'Triggered when OCR processing is finished' 
    },
    { 
      value: 'search.performed', 
      label: 'Search Performed', 
      description: 'Triggered when a search is executed' 
    },
    { 
      value: 'api.rate_limit_exceeded', 
      label: 'Rate Limit Exceeded', 
      description: 'Triggered when API rate limits are exceeded' 
    }
  ];

  const handleCreateWebhook = useCallback(async () => {
    if (!newWebhookUrl.trim() || selectedEvents.length === 0) {
      return;
    }

    // Validate URL format
    try {
      new URL(newWebhookUrl);
    } catch {
      alert('Please enter a valid URL');
      return;
    }

    const newWebhook = await createWebhook(newWebhookUrl.trim(), selectedEvents);
    if (newWebhook) {
      setNewWebhookUrl('');
      setSelectedEvents([]);
      setShowCreateDialog(false);
    }
  }, [newWebhookUrl, selectedEvents, createWebhook]);

  const handleToggleWebhook = useCallback(async (webhook: WebhookEndpoint) => {
    await updateWebhook(webhook.id, { active: !webhook.active });
  }, [updateWebhook]);

  const handleDeleteWebhook = useCallback(async (webhookId: string) => {
    if (confirm('Are you sure you want to delete this webhook? This action cannot be undone.')) {
      await deleteWebhook(webhookId);
    }
  }, [deleteWebhook]);

  const handleTestWebhook = useCallback(async (webhookId: string) => {
    setTestResults(prev => ({ ...prev, [webhookId]: { testing: true } }));
    
    const success = await testWebhook(webhookId);
    setTestResults(prev => ({
      ...prev,
      [webhookId]: {
        testing: false,
        success,
        timestamp: new Date().toISOString()
      }
    }));
  }, [testWebhook]);

  const handleToggleEvent = useCallback((event: WebhookEventType) => {
    setSelectedEvents(prev => 
      prev.includes(event)
        ? prev.filter(e => e !== event)
        : [...prev, event]
    );
  }, []);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  const getStatusIcon = (webhook: WebhookEndpoint) => {
    if (!webhook.active) {
      return <Pause className="h-4 w-4 text-gray-400" />;
    }
    
    if (webhook.failure_count > 5) {
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    }
    
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const getStatusBadge = (webhook: WebhookEndpoint) => {
    if (!webhook.active) {
      return <Badge variant="secondary">Inactive</Badge>;
    }
    
    if (webhook.failure_count > 5) {
      return <Badge variant="destructive">Issues</Badge>;
    }
    
    return <Badge variant="default">Active</Badge>;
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
              <Webhook className="h-5 w-5" />
              <CardTitle>Webhooks</CardTitle>
              <Badge variant="secondary">{webhooks.length}</Badge>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Webhook
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Webhook</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="webhookUrl">Webhook URL</Label>
                    <Input
                      id="webhookUrl"
                      placeholder="https://api.example.com/webhooks/verifynest"
                      value={newWebhookUrl}
                      onChange={(e) => setNewWebhookUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      The URL where webhook events will be sent
                    </p>
                  </div>

                  <div>
                    <Label>Events to Subscribe</Label>
                    <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                      {availableEvents.map(event => (
                        <div key={event.value} className="flex items-start space-x-2">
                          <Checkbox
                            id={event.value}
                            checked={selectedEvents.includes(event.value)}
                            onCheckedChange={() => handleToggleEvent(event.value)}
                          />
                          <div className="grid gap-1.5 leading-none">
                            <Label htmlFor={event.value} className="font-medium">
                              {event.label}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              {event.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Make sure your webhook endpoint can handle HTTPS requests and returns a 2xx status code.
                    </AlertDescription>
                  </Alert>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateWebhook}
                      disabled={!newWebhookUrl.trim() || selectedEvents.length === 0 || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        'Create Webhook'
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {isLoading && webhooks.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              <span>Loading webhooks...</span>
            </div>
          ) : webhooks.length === 0 ? (
            <div className="text-center py-8">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Webhook className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No Webhooks</h3>
              <p className="text-sm text-gray-500 mt-2">
                Create webhooks to receive real-time notifications about events.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {webhooks.map(webhook => {
                const testResult = testResults[webhook.id];
                
                return (
                  <Card key={webhook.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(webhook)}
                            <h4 className="font-medium break-all">
                              {webhook.url}
                            </h4>
                            {getStatusBadge(webhook)}
                          </div>
                          
                          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
                            <span>Created: {formatDate(webhook.created_at)}</span>
                            <span>Last delivery: {formatDate(webhook.last_delivery)}</span>
                            <span className="flex items-center space-x-1">
                              <Activity className="h-3 w-3" />
                              <span>{webhook.delivery_count} deliveries</span>
                            </span>
                            {webhook.failure_count > 0 && (
                              <span className="flex items-center space-x-1 text-red-600">
                                <XCircle className="h-3 w-3" />
                                <span>{webhook.failure_count} failures</span>
                              </span>
                            )}
                          </div>

                          <div className="mt-3">
                            <h5 className="text-sm font-medium text-gray-700 mb-2">Subscribed Events</h5>
                            <div className="flex flex-wrap gap-1">
                              {webhook.events.map((event, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {event.replace(/[_.]/g, ' ')}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3">
                            <div className="flex items-center space-x-2">
                              <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                                Secret: {webhook.secret.substring(0, 12)}...
                              </code>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(webhook.secret)}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {testResult && (
                            <div className="mt-3">
                              <div className="flex items-center space-x-2 text-sm">
                                {testResult.testing ? (
                                  <>
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                    <span>Testing webhook...</span>
                                  </>
                                ) : (
                                  <>
                                    {testResult.success ? (
                                      <CheckCircle className="h-3 w-3 text-green-500" />
                                    ) : (
                                      <XCircle className="h-3 w-3 text-red-500" />
                                    )}
                                    <span>
                                      Test {testResult.success ? 'passed' : 'failed'} - {formatDate(testResult.timestamp)}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2 ml-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleTestWebhook(webhook.id)}
                            disabled={isLoading || testResults[webhook.id]?.testing}
                          >
                            <TestTube className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleWebhook(webhook)}
                            disabled={isLoading}
                          >
                            {webhook.active ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              window.open(webhook.url, '_blank');
                            }}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteWebhook(webhook.id)}
                            className="text-red-600 hover:text-red-700"
                            disabled={isLoading}
                          >
                            <Trash2 className="h-4 w-4" />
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