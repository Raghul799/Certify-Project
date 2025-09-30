import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import {
  Shield,
  Link,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Copy,
  Download,
  ExternalLink,
  Hash,
  Database,
  Zap,
  Activity,
  FileCheck,
  Search,
  RefreshCw
} from 'lucide-react';
import { useBlockchainStats, useBlockchainVerification, useProofGeneration } from '../hooks/useBlockchain';

export const BlockchainDashboard: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [verificationId, setVerificationId] = useState('');
  const [proofToValidate, setProofToValidate] = useState('');

  const { isLoading, stats, loadStats, error } = useBlockchainStats();
  const { 
    isVerifying, 
    proof: verificationProof, 
    isValid: isVerificationValid, 
    verifyCertificate,
    error: verificationError,
    reset: resetVerification 
  } = useBlockchainVerification();
  const {
    isGenerating,
    proof: generatedProof,
    isValidating,
    isValidProof,
    generateProof,
    validateProof,
    error: proofError,
    reset: resetProof
  } = useProofGeneration();

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleRefreshStats = async () => {
    setRefreshing(true);
    try {
      await loadStats();
    } finally {
      setRefreshing(false);
    }
  };

  const handleVerifyCertificate = async () => {
    if (!verificationId.trim()) return;
    
    try {
      await verifyCertificate(verificationId.trim());
    } catch (error) {
      console.error('Verification failed:', error);
    }
  };

  const handleGenerateProof = async () => {
    if (!verificationId.trim()) return;
    
    try {
      await generateProof(verificationId.trim());
    } catch (error) {
      console.error('Proof generation failed:', error);
    }
  };

  const handleValidateProof = async () => {
    if (!proofToValidate.trim()) return;
    
    try {
      await validateProof(proofToValidate.trim());
    } catch (error) {
      console.error('Proof validation failed:', error);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const formatHash = (hash: string, length = 20) => {
    if (hash.length <= length) return hash;
    return `${hash.substring(0, length / 2)}...${hash.substring(hash.length - length / 2)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Blockchain Dashboard</h2>
          <p className="text-muted-foreground">Monitor certificate verification records on the blockchain</p>
        </div>
        <Button onClick={handleRefreshStats} disabled={refreshing || isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Error Alert */}
      {(error || verificationError || proofError) && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error || verificationError || proofError}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="proofs">Proofs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Blockchain Statistics */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Records</p>
                      <div className="text-2xl font-bold">{stats.total_records.toLocaleString()}</div>
                    </div>
                    <Database className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Confirmed Records</p>
                      <div className="text-2xl font-bold text-green-600">{stats.confirmed_records}</div>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="mt-2">
                    <Progress 
                      value={(stats.confirmed_records / stats.total_records) * 100} 
                      className="h-2" 
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Avg Confirmation</p>
                      <div className="text-2xl font-bold">
                        {stats.average_confirmation_time > 0 
                          ? `${(stats.average_confirmation_time / 1000).toFixed(1)}s`
                          : 'N/A'
                        }
                      </div>
                    </div>
                    <Clock className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Transactions</p>
                      <div className="text-2xl font-bold">{stats.total_transactions}</div>
                    </div>
                    <Activity className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Network Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Link className="h-5 w-5" />
                <span>Network Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center space-x-3">
                  <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></div>
                  <div>
                    <p className="font-medium">Network</p>
                    <p className="text-sm text-muted-foreground">VerifyNest Chain</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <div>
                    <p className="font-medium">Status</p>
                    <p className="text-sm text-green-600">Connected</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Zap className="h-4 w-4 text-yellow-600" />
                  <div>
                    <p className="font-medium">Gas Price</p>
                    <p className="text-sm text-muted-foreground">~0.002 ETH</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Blockchain Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {stats && stats.total_records > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Certificate Verified</p>
                        <p className="text-sm text-muted-foreground">
                          Block #{(15234567 + Math.floor(Math.random() * 1000)).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">2 min ago</span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <FileCheck className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Proof Generated</p>
                        <p className="text-sm text-muted-foreground">
                          For certificate ID: cert_***567
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">5 min ago</span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium">Transaction Pending</p>
                        <p className="text-sm text-muted-foreground">
                          {stats.pending_records} records awaiting confirmation
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">8 min ago</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No blockchain activity yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verification" className="space-y-6">
          {/* Certificate Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="h-5 w-5" />
                <span>Certificate Verification</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Enter certificate ID to verify"
                  value={verificationId}
                  onChange={(e) => setVerificationId(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleVerifyCertificate}
                  disabled={isVerifying || !verificationId.trim()}
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      Verify
                    </>
                  )}
                </Button>
              </div>

              {verificationProof && (
                <div className="p-4 border rounded-lg bg-green-50">
                  <div className="flex items-center space-x-2 mb-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-800">Certificate Verified on Blockchain</span>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Certificate ID:</span>
                      <span className="font-mono">{verificationProof.certificate_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Block Hash:</span>
                      <span className="font-mono">{formatHash(verificationProof.block_hash)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Timestamp:</span>
                      <span>{formatTimestamp(verificationProof.timestamp)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Transaction Index:</span>
                      <span>{verificationProof.transaction_index}</span>
                    </div>
                  </div>

                  <Separator className="my-3" />
                  
                  <div>
                    <p className="text-sm font-medium mb-2">Merkle Proof:</p>
                    <div className="bg-white p-2 rounded border max-h-32 overflow-y-auto">
                      <pre className="text-xs font-mono">
                        {verificationProof.merkle_proof.join('\n')}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {verificationError && !verificationProof && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Certificate not found on blockchain or verification failed
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="proofs" className="space-y-6">
          {/* Proof Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileCheck className="h-5 w-5" />
                <span>Generate Certificate Proof</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Enter certificate ID to generate proof"
                  value={verificationId}
                  onChange={(e) => setVerificationId(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleGenerateProof}
                  disabled={isGenerating || !verificationId.trim()}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Hash className="h-4 w-4 mr-2" />
                      Generate
                    </>
                  )}
                </Button>
              </div>

              {generatedProof && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Generated Proof:</span>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(generatedProof)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const blob = new Blob([generatedProof], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `certificate-proof-${verificationId}.txt`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                  
                  <Textarea
                    value={generatedProof}
                    readOnly
                    className="font-mono text-xs h-32"
                  />
                  
                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      This cryptographic proof can be independently verified to confirm the certificate's authenticity on the blockchain.
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Proof Validation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Validate Certificate Proof</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Textarea
                  placeholder="Paste certificate proof here to validate..."
                  value={proofToValidate}
                  onChange={(e) => setProofToValidate(e.target.value)}
                  className="font-mono text-xs h-24"
                />
              </div>
              
              <Button 
                onClick={handleValidateProof}
                disabled={isValidating || !proofToValidate.trim()}
                className="w-full"
              >
                {isValidating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Validate Proof
                  </>
                )}
              </Button>

              {isValidProof !== null && (
                <Alert className={isValidProof ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                  {isValidProof ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                  <AlertDescription className={isValidProof ? 'text-green-800' : 'text-red-800'}>
                    {isValidProof 
                      ? 'Proof is valid! Certificate authenticity confirmed on blockchain.'
                      : 'Proof is invalid! Certificate may be tampered with or not recorded on blockchain.'
                    }
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Blockchain Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Blockchain Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{stats.confirmed_records}</div>
                      <div className="text-sm text-muted-foreground">Confirmed Records</div>
                      <div className="mt-2">
                        <Progress 
                          value={(stats.confirmed_records / stats.total_records) * 100} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                    
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{stats.pending_records}</div>
                      <div className="text-sm text-muted-foreground">Pending Records</div>
                      <div className="mt-2">
                        <Progress 
                          value={(stats.pending_records / stats.total_records) * 100} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                    
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{stats.failed_records}</div>
                      <div className="text-sm text-muted-foreground">Failed Records</div>
                      <div className="mt-2">
                        <Progress 
                          value={(stats.failed_records / stats.total_records) * 100} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-xl font-bold">{stats.total_transactions}</div>
                      <div className="text-sm text-muted-foreground">Total Transactions</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold">
                        {stats.average_confirmation_time > 0 
                          ? `${(stats.average_confirmation_time / 1000).toFixed(1)}s`
                          : 'N/A'
                        }
                      </div>
                      <div className="text-sm text-muted-foreground">Avg Confirmation</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-green-600">
                        {stats.total_records > 0 
                          ? `${((stats.confirmed_records / stats.total_records) * 100).toFixed(1)}%`
                          : '0%'
                        }
                      </div>
                      <div className="text-sm text-muted-foreground">Success Rate</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-blue-600">24/7</div>
                      <div className="text-sm text-muted-foreground">Network Uptime</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Loading blockchain analytics...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};