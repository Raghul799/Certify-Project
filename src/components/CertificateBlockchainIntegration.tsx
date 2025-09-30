import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import {
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle,
  Hash,
  Link,
  ExternalLink,
  Copy,
  RefreshCw,
  FileCheck,
  Zap,
  Database,
  Activity
} from 'lucide-react';
import { useBlockchainRecord, useTransactionMonitoring } from '../hooks/useBlockchain';
import { CertificateBlockchainRecord, BlockchainTransaction } from '../lib/blockchainService';

interface CertificateBlockchainIntegrationProps {
  certificate_id: string;
  institution_id: string;
  certificate_data: any;
  metadata: any;
  onRecordSuccess?: (record: CertificateBlockchainRecord) => void;
  onRecordError?: (error: string) => void;
}

export const CertificateBlockchainIntegration: React.FC<CertificateBlockchainIntegrationProps> = ({
  certificate_id,
  institution_id,
  certificate_data,
  metadata,
  onRecordSuccess,
  onRecordError
}) => {
  const [issuerAddress] = useState('0x742d35Cc6634C0532925a3b8D40c6f8b2c8b3c0A');
  const [autoRecord, setAutoRecord] = useState(false);

  const {
    isRecording,
    transaction,
    record,
    recordCertificate,
    getRecord,
    error: recordError,
    reset: resetRecord
  } = useBlockchainRecord();

  const {
    isMonitoring,
    monitorTransaction,
    getTransaction,
    reset: resetMonitoring
  } = useTransactionMonitoring();

  useEffect(() => {
    // Load existing record if available
    if (certificate_id) {
      getRecord(certificate_id);
    }
  }, [certificate_id, getRecord]);

  useEffect(() => {
    // Auto-record if enabled and not already recorded
    if (autoRecord && certificate_id && !record && !isRecording) {
      handleRecordCertificate();
    }
  }, [autoRecord, certificate_id, record, isRecording]);

  useEffect(() => {
    // Monitor transaction if we have one
    if (transaction && transaction.status === 'pending') {
      monitorTransaction(transaction.transaction_hash);
    }
  }, [transaction, monitorTransaction]);

  useEffect(() => {
    // Handle record success/error callbacks
    if (record && record.verification_status === 'confirmed' && onRecordSuccess) {
      onRecordSuccess(record);
    }
    
    if (recordError && onRecordError) {
      onRecordError(recordError);
    }
  }, [record, recordError, onRecordSuccess, onRecordError]);

  const handleRecordCertificate = async () => {
    try {
      await recordCertificate(
        certificate_id,
        institution_id,
        certificate_data,
        metadata,
        issuerAddress
      );
    } catch (error) {
      console.error('Failed to record certificate:', error);
    }
  };

  const handleRetryRecording = () => {
    resetRecord();
    resetMonitoring();
    handleRecordCertificate();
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

  const currentTransaction = transaction ? getTransaction(transaction.transaction_hash) : transaction;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Link className="h-5 w-5" />
          <span>Blockchain Integration</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Recording Status */}
        {!record && !isRecording && !recordError && (
          <div className="text-center py-6">
            <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-medium mb-2">Certificate Not Recorded</h3>
            <p className="text-muted-foreground mb-4">
              This certificate hasn't been recorded on the blockchain yet. 
              Recording provides immutable proof of authenticity.
            </p>
            <Button onClick={handleRecordCertificate} className="mr-2">
              <Shield className="h-4 w-4 mr-2" />
              Record on Blockchain
            </Button>
          </div>
        )}

        {/* Recording in Progress */}
        {isRecording && (
          <div className="text-center py-6">
            <div className="animate-spin h-12 w-12 mx-auto mb-4">
              <RefreshCw className="h-12 w-12 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Recording Certificate...</h3>
            <p className="text-muted-foreground mb-4">
              Creating immutable record on blockchain. This may take a few moments.
            </p>
            <Progress value={33} className="w-full max-w-md mx-auto" />
          </div>
        )}

        {/* Transaction Monitoring */}
        {transaction && !record && (
          <Alert>
            <Activity className="h-4 w-4" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Transaction Submitted</p>
                  <p className="text-sm">
                    Hash: <span className="font-mono">{formatHash(transaction.transaction_hash)}</span>
                  </p>
                </div>
                <Badge variant="outline" className={getStatusColor(currentTransaction?.status || transaction.status)}>
                  {currentTransaction?.status || transaction.status}
                </Badge>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Recording Error */}
        {recordError && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Recording Failed</p>
                  <p className="text-sm">{recordError}</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleRetryRecording}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Successful Recording */}
        {record && record.verification_status === 'confirmed' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Certificate Recorded on Blockchain</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="font-medium text-muted-foreground">Certificate Hash</label>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="font-mono text-xs bg-gray-100 p-1 rounded">
                    {formatHash(record.certificate_hash)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1"
                    onClick={() => copyToClipboard(record.certificate_hash)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="font-medium text-muted-foreground">Block Number</label>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="font-mono">#{record.block_number?.toLocaleString()}</span>
                  <Button variant="ghost" size="sm" className="p-1">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="font-medium text-muted-foreground">Transaction Hash</label>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="font-mono text-xs bg-gray-100 p-1 rounded">
                    {record.transaction_hash ? formatHash(record.transaction_hash) : 'N/A'}
                  </span>
                  {record.transaction_hash && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1"
                      onClick={() => copyToClipboard(record.transaction_hash!)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <label className="font-medium text-muted-foreground">Recorded At</label>
                <div className="mt-1">
                  <span className="text-sm">{formatTimestamp(record.timestamp)}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Verification Details */}
            <div className="space-y-3">
              <h4 className="font-medium">Verification Details</h4>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Issuer Address:</span>
                  <div className="font-mono text-xs mt-1">{formatHash(record.issuer_address)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <div className="mt-1">
                    <Badge variant="outline" className={getStatusColor(record.verification_status)}>
                      {record.verification_status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-muted-foreground">Metadata Hash:</span>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="font-mono text-xs bg-gray-100 p-1 rounded">
                    {formatHash(record.metadata_hash)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1"
                    onClick={() => copyToClipboard(record.metadata_hash)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <FileCheck className="h-4 w-4 mr-2" />
                Generate Proof
              </Button>
              <Button variant="outline" size="sm">
                <Hash className="h-4 w-4 mr-2" />
                View on Explorer
              </Button>
            </div>
          </div>
        )}

        {/* Pending Confirmation */}
        {record && record.verification_status === 'pending' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-yellow-600">
              <Clock className="h-5 w-5" />
              <span className="font-medium">Awaiting Blockchain Confirmation</span>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Transaction has been submitted to the blockchain and is being processed.</p>
              <p className="mt-1">
                Transaction Hash: <span className="font-mono">{record.transaction_hash ? formatHash(record.transaction_hash) : 'N/A'}</span>
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Progress value={66} className="flex-1" />
              <span className="text-sm text-muted-foreground">Confirming...</span>
            </div>
          </div>
        )}

        {/* Failed Recording */}
        {record && record.verification_status === 'failed' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">Blockchain Recording Failed</span>
            </div>

            <p className="text-sm text-muted-foreground">
              The certificate recording transaction failed on the blockchain. 
              This could be due to network congestion or insufficient gas fees.
            </p>

            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={handleRetryRecording}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry Recording
              </Button>
              <Button variant="outline" size="sm">
                <Zap className="h-4 w-4 mr-2" />
                Increase Gas Fee
              </Button>
            </div>
          </div>
        )}

        {/* Gas Fee Information */}
        <Alert>
          <Zap className="h-4 w-4" />
          <AlertDescription>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">Estimated Gas Fee</p>
                <p className="text-sm">~0.002 ETH (${(0.002 * 2500).toFixed(2)} USD)</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Network Fee</p>
                <p className="text-sm">Standard Priority</p>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};