import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import {
  Shield,
  Globe,
  FileText,
  Terminal,
  Code,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Copy,
  RefreshCw,
  Clock,
  ExternalLink
} from 'lucide-react';
import { useDomainVerification } from '../hooks/useInstitution';
import { DomainVerificationChallenge } from '../lib/institutionService';

interface DomainVerificationComponentProps {
  institutionId: string;
  domain: string;
  onVerificationComplete?: (verified: boolean) => void;
}

export const DomainVerificationComponent: React.FC<DomainVerificationComponentProps> = ({
  institutionId,
  domain,
  onVerificationComplete
}) => {
  const {
    isInitiating,
    isVerifying,
    challenge,
    verified,
    error,
    initiateDomainVerification,
    verifyDomain,
    reset
  } = useDomainVerification();

  const [selectedMethod, setSelectedMethod] = useState<'file' | 'dns' | 'meta'>('file');
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  const handleInitiateVerification = async () => {
    try {
      await initiateDomainVerification(institutionId, domain, selectedMethod);
    } catch (err) {
      console.error('Failed to initiate verification:', err);
    }
  };

  const handleVerifyDomain = async () => {
    try {
      const result = await verifyDomain(institutionId, domain);
      if (result.verified) {
        onVerificationComplete?.(true);
      }
    } catch (err) {
      console.error('Verification failed:', err);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(type);
      setTimeout(() => setCopySuccess(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getMethodDescription = (method: 'file' | 'dns' | 'meta') => {
    switch (method) {
      case 'file':
        return 'Upload a verification file to your website';
      case 'dns':
        return 'Add a DNS TXT record to your domain';
      case 'meta':
        return 'Add a meta tag to your website homepage';
      default:
        return '';
    }
  };

  const getMethodDifficulty = (method: 'file' | 'dns' | 'meta') => {
    switch (method) {
      case 'file':
        return { level: 'Easy', color: 'text-green-600' };
      case 'meta':
        return { level: 'Easy', color: 'text-green-600' };
      case 'dns':
        return { level: 'Advanced', color: 'text-orange-600' };
      default:
        return { level: 'Unknown', color: 'text-gray-600' };
    }
  };

  const renderInstructions = (challenge: DomainVerificationChallenge) => {
    switch (challenge.method) {
      case 'file':
        return (
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2 flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                File Upload Method
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Create a text file and upload it to your website's root directory.
              </p>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">1. Create a file named:</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm">
                      verifynest-verification.txt
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard('verifynest-verification.txt', 'filename')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {copySuccess === 'filename' && (
                      <span className="text-green-600 text-sm">Copied!</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">2. Add this content to the file:</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm break-all">
                      {challenge.verification_code}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(challenge.verification_code, 'code')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {copySuccess === 'code' && (
                      <span className="text-green-600 text-sm">Copied!</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">3. Upload the file to:</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm">
                      https://{domain}/.well-known/verifynest-verification.txt
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(`https://${domain}/.well-known/verifynest-verification.txt`, 'url')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {copySuccess === 'url' && (
                      <span className="text-green-600 text-sm">Copied!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'dns':
        return (
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2 flex items-center">
                <Terminal className="h-4 w-4 mr-2" />
                DNS Record Method
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Add a TXT record to your domain's DNS settings.
              </p>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Record Type:</label>
                  <div className="mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm">TXT</code>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Name/Host:</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm">
                      _verifynest.{domain}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(`_verifynest.${domain}`, 'dns-name')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {copySuccess === 'dns-name' && (
                      <span className="text-green-600 text-sm">Copied!</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Value:</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm break-all">
                      {challenge.verification_code}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(challenge.verification_code, 'dns-value')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {copySuccess === 'dns-value' && (
                      <span className="text-green-600 text-sm">Copied!</span>
                    )}
                  </div>
                </div>
              </div>

              <Alert className="mt-4">
                <Clock className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  DNS changes can take up to 48 hours to propagate. Wait a few minutes before verifying.
                </AlertDescription>
              </Alert>
            </div>
          </div>
        );

      case 'meta':
        return (
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2 flex items-center">
                <Code className="h-4 w-4 mr-2" />
                Meta Tag Method
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Add a meta tag to your website's homepage HTML.
              </p>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Add this meta tag to your homepage:</label>
                  <div className="flex items-start space-x-2 mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm block flex-1 break-all">
                      {`<meta name="verifynest-verification" content="${challenge.verification_code}">`}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(
                        `<meta name="verifynest-verification" content="${challenge.verification_code}">`,
                        'meta-tag'
                      )}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {copySuccess === 'meta-tag' && (
                      <span className="text-green-600 text-sm">Copied!</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Place it in the {'<head>'} section of:</label>
                  <div className="mt-1">
                    <code className="bg-secondary px-2 py-1 rounded text-sm">
                      https://{domain}
                    </code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (verified) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-green-600">
            <CheckCircle className="h-6 w-6" />
            <span>Domain Verified Successfully!</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Your domain {domain} has been successfully verified. Your institution is now eligible for certificate verification.
            </AlertDescription>
          </Alert>
          <div className="mt-4">
            <Button onClick={() => window.location.href = '/dashboard'}>
              Continue to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="h-6 w-6" />
            <span>Domain Verification</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Verify ownership of <code className="bg-muted px-1 rounded">{domain}</code> to complete your institution registration.
          </p>
        </CardHeader>
        <CardContent>
          {!challenge ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Choose Verification Method</h3>
                
                <Tabs value={selectedMethod} onValueChange={(value) => setSelectedMethod(value as 'file' | 'dns' | 'meta')}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="file">File Upload</TabsTrigger>
                    <TabsTrigger value="dns">DNS Record</TabsTrigger>
                    <TabsTrigger value="meta">Meta Tag</TabsTrigger>
                  </TabsList>
                  
                  <div className="mt-4">
                    {(['file', 'dns', 'meta'] as const).map((method) => {
                      const difficulty = getMethodDifficulty(method);
                      return (
                        <TabsContent key={method} value={method} className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{getMethodDescription(method)}</p>
                              <p className="text-sm text-muted-foreground">
                                Difficulty: <span className={difficulty.color}>{difficulty.level}</span>
                              </p>
                            </div>
                          </div>
                        </TabsContent>
                      );
                    })}
                  </div>
                </Tabs>
              </div>

              <Separator />

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Ready to start verification with the {selectedMethod} method?
                  </p>
                </div>
                <Button onClick={handleInitiateVerification} disabled={isInitiating}>
                  {isInitiating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating Challenge...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      Start Verification
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Verification Instructions</h3>
                  <p className="text-sm text-muted-foreground">
                    Follow these steps to verify your domain ownership
                  </p>
                </div>
                <Badge variant="outline">
                  {challenge.method.toUpperCase()} Method
                </Badge>
              </div>

              {renderInstructions(challenge)}

              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  This verification challenge expires in {Math.ceil((challenge.expires_at.getTime() - Date.now()) / (1000 * 60 * 60))} hours.
                </AlertDescription>
              </Alert>

              <Separator />

              <div className="flex justify-between items-center">
                <Button variant="outline" onClick={reset}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Start Over
                </Button>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => window.open(`https://${domain}`, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Visit Domain
                  </Button>
                  <Button onClick={handleVerifyDomain} disabled={isVerifying}>
                    {isVerifying ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Verify Now
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
};