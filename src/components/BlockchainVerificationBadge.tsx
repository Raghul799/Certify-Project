import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  Copy,
  Hash,
  Database,
  Info,
  Eye,
  X
} from 'lucide-react';
import { useBlockchainVerification, useProofGeneration } from '../hooks/useBlockchain';
import { VerificationProof } from '../lib/blockchainService';

interface BlockchainVerificationBadgeProps {
  certificate_id: string;
  showDetails?: boolean;
  compact?: boolean;
  onVerificationComplete?: (proof: VerificationProof | null) => void;
}

export const BlockchainVerificationBadge: React.FC<BlockchainVerificationBadgeProps> = ({
  certificate_id,
  showDetails = false,
  compact = false,
  onVerificationComplete
}) => {
  const [detailsOpen, setDetailsOpen] = useState(showDetails);
  const [autoVerify, setAutoVerify] = useState(true);

  const {
    isVerifying,
    proof,
    isValid,
    verifyCertificate,
    error: verificationError,
    reset: resetVerification
  } = useBlockchainVerification();

  const {
    isGenerating,
    proof: certificateProof,
    generateProof,
    error: proofError
  } = useProofGeneration();

  useEffect(() => {
    if (autoVerify && certificate_id && !proof && !isVerifying && !verificationError) {
      handleVerify();
    }
  }, [certificate_id, autoVerify]);

  useEffect(() => {
    if (onVerificationComplete) {
      onVerificationComplete(proof);
    }
  }, [proof, onVerificationComplete]);

  const handleVerify = async () => {
    try {
      await verifyCertificate(certificate_id);
    } catch (error) {
      console.error('Verification failed:', error);
    }
  };

  const handleGenerateProof = async () => {
    try {
      await generateProof(certificate_id);
    } catch (error) {
      console.error('Proof generation failed:', error);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const formatHash = (hash: string, length = 12) => {
    if (hash.length <= length) return hash;
    return `${hash.substring(0, length / 2)}...${hash.substring(hash.length - length / 2)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Compact view for smaller spaces
  if (compact) {
    return (
      <div className="flex items-center space-x-2">
        {isVerifying ? (
          <Badge variant="outline" className="text-yellow-600 bg-yellow-50 border-yellow-200">
            <Clock className="h-3 w-3 mr-1 animate-pulse" />
            Verifying...
          </Badge>
        ) : proof && isValid ? (
          <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
            <Shield className="h-3 w-3 mr-1" />
            Blockchain Verified
          </Badge>
        ) : verificationError || (!proof && !isVerifying) ? (
          <Badge variant="outline" className="text-gray-600 bg-gray-50 border-gray-200">
            <Database className="h-3 w-3 mr-1" />
            Not on Chain
          </Badge>
        ) : (
          <Badge variant="outline" className="text-red-600 bg-red-50 border-red-200">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Verification Failed
          </Badge>
        )}
        
        {proof && (
          <Button
            variant="ghost"
            size="sm"
            className="p-1"
            onClick={() => setDetailsOpen(true)}
          >
            <Eye className="h-3 w-3" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {isVerifying ? (
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-yellow-600 animate-pulse" />
              <div>
                <p className="font-medium">Verifying on Blockchain...</p>
                <p className="text-sm text-muted-foreground">Checking immutable records</p>
              </div>
            </div>
          ) : proof && isValid ? (
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">Blockchain Verified</p>
                <p className="text-sm text-green-600">Certificate authenticity confirmed</p>
              </div>
            </div>
          ) : verificationError || (!proof && !isVerifying) ? (
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium">Not Recorded on Blockchain</p>
                <p className="text-sm text-muted-foreground">
                  {verificationError || 'No blockchain record found'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-800">Verification Failed</p>
                <p className="text-sm text-red-600">Unable to verify on blockchain</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          {!proof && !isVerifying && (
            <Button variant="outline" size="sm" onClick={handleVerify}>
              <Shield className="h-4 w-4 mr-2" />
              Verify
            </Button>
          )}
          
          {proof && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setDetailsOpen(!detailsOpen)}
            >
              <Info className="h-4 w-4 mr-2" />
              {detailsOpen ? 'Hide' : 'Show'} Details
            </Button>
          )}
        </div>
      </div>

      {/* Detailed Information */}
      {detailsOpen && proof && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Blockchain Verification Details</span>
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDetailsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Certificate Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Certificate ID</label>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="font-mono text-sm">{proof.certificate_id}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1"
                    onClick={() => copyToClipboard(proof.certificate_id)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Verification Time</label>
                <div className="mt-1">
                  <span className="text-sm">{formatTimestamp(proof.timestamp)}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Blockchain Information */}
            <div className="space-y-3">
              <h4 className="font-medium">Blockchain Record</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="font-medium text-muted-foreground">Block Hash</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="font-mono text-xs bg-gray-100 p-1 rounded">
                      {formatHash(proof.block_hash, 16)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1"
                      onClick={() => copyToClipboard(proof.block_hash)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="font-medium text-muted-foreground">Transaction Index</label>
                  <div className="mt-1">
                    <span className="font-mono">#{proof.transaction_index}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="font-medium text-muted-foreground">Merkle Proof (Cryptographic Evidence)</label>
                <div className="mt-1 bg-gray-50 p-3 rounded border">
                  <div className="text-xs font-mono space-y-1 max-h-32 overflow-y-auto">
                    {proof.merkle_proof.map((hash, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-gray-600">{index + 1}.</span>
                        <span className="flex-1 mx-2">{formatHash(hash, 40)}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1"
                          onClick={() => copyToClipboard(hash)}
                        >
                          <Copy className="h-2 w-2" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateProof}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-pulse" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Hash className="h-4 w-4 mr-2" />
                    Generate Certificate Proof
                  </>
                )}
              </Button>

              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" />
                View on Explorer
              </Button>

              <Button 
                variant="outline" 
                size="sm"
                onClick={() => copyToClipboard(JSON.stringify(proof, null, 2))}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy Proof Data
              </Button>
            </div>

            {/* Generated Proof */}
            {certificateProof && (
              <Alert>
                <Hash className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-medium">Certificate Proof Generated</p>
                    <div className="bg-white p-2 rounded border">
                      <pre className="text-xs font-mono max-h-20 overflow-y-auto">
                        {certificateProof}
                      </pre>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(certificateProof)}
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {proofError && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Failed to generate proof: {proofError}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Verification Help */}
      {!proof && !isVerifying && !verificationError && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            This certificate has not been recorded on the blockchain. 
            Blockchain verification provides cryptographic proof of authenticity and prevents tampering.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};