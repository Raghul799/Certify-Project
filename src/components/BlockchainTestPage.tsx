import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import {
  Shield,
  Database,
  Activity,
  Hash,
  TestTube,
  Play,
  RotateCcw
} from 'lucide-react';
import { BlockchainDashboard } from './BlockchainDashboard';
import { CertificateBlockchainIntegration } from './CertificateBlockchainIntegration';
import { BlockchainVerificationBadge } from './BlockchainVerificationBadge';
import { BlockchainAnalytics } from './BlockchainAnalytics';
import { useBlockchainRecord, useBlockchainVerification, useProofGeneration } from '../hooks/useBlockchain';

export const BlockchainTestPage: React.FC = () => {
  // Test certificate data
  const [testCertificateId, setTestCertificateId] = useState('cert_test_' + Date.now());
  const [testInstitutionId, setTestInstitutionId] = useState('inst_mock_1');
  const [testCertificateData, setTestCertificateData] = useState(JSON.stringify({
    student_name: "John Doe",
    course_name: "Computer Science",
    graduation_date: "2024-05-15",
    degree: "Bachelor of Science",
    gpa: 3.8,
    honors: "Cum Laude"
  }, null, 2));
  const [testMetadata, setTestMetadata] = useState(JSON.stringify({
    issuer: "Massachusetts Institute of Technology",
    issuer_id: "inst_mock_1",
    issue_date: new Date().toISOString(),
    certificate_type: "degree",
    verification_level: "institutional"
  }, null, 2));

  // Demo mode state
  const [demoMode, setDemoMode] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  const demoSteps = [
    "Record certificate on blockchain",
    "Verify certificate authenticity", 
    "Generate cryptographic proof",
    "Validate proof independently",
    "View blockchain analytics"
  ];

  const handleStartDemo = () => {
    setDemoMode(true);
    setDemoStep(0);
  };

  const handleNextDemoStep = () => {
    setDemoStep(prev => (prev + 1) % demoSteps.length);
  };

  const handleResetDemo = () => {
    setDemoMode(false);
    setDemoStep(0);
  };

  const generateNewTestData = () => {
    const newId = 'cert_test_' + Date.now();
    setTestCertificateId(newId);
    
    const newData = {
      student_name: "Jane Smith",
      course_name: "Data Science",
      graduation_date: "2024-06-20",
      degree: "Master of Science",
      gpa: 3.9,
      honors: "Magna Cum Laude"
    };
    setTestCertificateData(JSON.stringify(newData, null, 2));
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Blockchain Integration Test</h1>
          <p className="text-muted-foreground">
            Test and demonstrate blockchain verification capabilities
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline" onClick={generateNewTestData}>
            <RotateCcw className="h-4 w-4 mr-2" />
            New Test Data
          </Button>
          {!demoMode ? (
            <Button onClick={handleStartDemo}>
              <Play className="h-4 w-4 mr-2" />
              Start Demo
            </Button>
          ) : (
            <div className="flex space-x-2">
              <Button onClick={handleNextDemoStep}>
                Next: {demoSteps[demoStep]}
              </Button>
              <Button variant="outline" onClick={handleResetDemo}>
                Reset Demo
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Demo Progress */}
      {demoMode && (
        <Alert>
          <TestTube className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div>
                <strong>Demo Mode Active</strong> - Step {demoStep + 1} of {demoSteps.length}
                <p className="text-sm mt-1">{demoSteps[demoStep]}</p>
              </div>
              <div className="text-sm font-mono">
                Progress: {Math.round(((demoStep + 1) / demoSteps.length) * 100)}%
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="integration" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="integration">Integration</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="testing">Testing</TabsTrigger>
        </TabsList>

        <TabsContent value="integration" className="space-y-6">
          {/* Test Data Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Test Certificate Data</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="certificateId">Certificate ID</Label>
                  <Input
                    id="certificateId"
                    value={testCertificateId}
                    onChange={(e) => setTestCertificateId(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="institutionId">Institution ID</Label>
                  <Input
                    id="institutionId"
                    value={testInstitutionId}
                    onChange={(e) => setTestInstitutionId(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="certificateData">Certificate Data (JSON)</Label>
                  <Textarea
                    id="certificateData"
                    value={testCertificateData}
                    onChange={(e) => setTestCertificateData(e.target.value)}
                    className="font-mono text-sm h-32"
                  />
                </div>
                <div>
                  <Label htmlFor="metadata">Metadata (JSON)</Label>
                  <Textarea
                    id="metadata"
                    value={testMetadata}
                    onChange={(e) => setTestMetadata(e.target.value)}
                    className="font-mono text-sm h-32"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Blockchain Integration Component */}
          <CertificateBlockchainIntegration
            certificate_id={testCertificateId}
            institution_id={testInstitutionId}
            certificate_data={JSON.parse(testCertificateData || '{}')}
            metadata={JSON.parse(testMetadata || '{}')}
            onRecordSuccess={(record) => {
              console.log('Certificate recorded successfully:', record);
            }}
            onRecordError={(error) => {
              console.error('Certificate recording failed:', error);
            }}
          />
        </TabsContent>

        <TabsContent value="verification" className="space-y-6">
          {/* Verification Badge Demo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Certificate Verification</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Full Verification Badge */}
                <div>
                  <h3 className="font-medium mb-3">Full Verification Display</h3>
                  <BlockchainVerificationBadge
                    certificate_id={testCertificateId}
                    showDetails={false}
                    compact={false}
                  />
                </div>

                <Separator />

                {/* Compact Verification Badge */}
                <div>
                  <h3 className="font-medium mb-3">Compact Verification Badge</h3>
                  <BlockchainVerificationBadge
                    certificate_id={testCertificateId}
                    showDetails={false}
                    compact={true}
                  />
                </div>

                <Separator />

                {/* Pre-verified Certificate Examples */}
                <div>
                  <h3 className="font-medium mb-3">Example Verified Certificates</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">cert_mock_1</p>
                        <p className="text-sm text-muted-foreground">Mock verified certificate</p>
                      </div>
                      <BlockchainVerificationBadge
                        certificate_id="cert_mock_1"
                        compact={true}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">cert_mock_2</p>
                        <p className="text-sm text-muted-foreground">Another verified certificate</p>
                      </div>
                      <BlockchainVerificationBadge
                        certificate_id="cert_mock_2"
                        compact={true}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dashboard">
          <BlockchainDashboard />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Global Analytics */}
          <BlockchainAnalytics showGlobalStats={true} />
          
          <Separator />
          
          {/* Institution Analytics */}
          <div>
            <h2 className="text-xl font-bold mb-4">Institution-Specific Analytics</h2>
            <BlockchainAnalytics 
              institution_id={testInstitutionId}
              showGlobalStats={false} 
            />
          </div>
        </TabsContent>

        <TabsContent value="testing" className="space-y-6">
          {/* Testing Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TestTube className="h-5 w-5" />
                <span>Blockchain Testing Tools</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Hash Generation Test */}
              <div>
                <h3 className="font-medium mb-3">Hash Generation Test</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Input Data</Label>
                    <Textarea
                      placeholder="Enter data to hash..."
                      className="mt-1 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <Label>Generated Hash</Label>
                    <div className="mt-1 p-3 bg-gray-100 rounded font-mono text-sm">
                      0xa1b2c3d4e5f6789012345678901234567890abcdef...
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Network Simulation */}
              <div>
                <h3 className="font-medium mb-3">Network Simulation</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-green-600">99.9%</div>
                    <div className="text-sm text-muted-foreground">Uptime</div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-blue-600">2.1s</div>
                    <div className="text-sm text-muted-foreground">Block Time</div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-purple-600">20</div>
                    <div className="text-sm text-muted-foreground">Gas Price (gwei)</div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-orange-600">150</div>
                    <div className="text-sm text-muted-foreground">TPS</div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Test Scenarios */}
              <div>
                <h3 className="font-medium mb-3">Test Scenarios</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="outline" className="h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Success Scenario</div>
                      <div className="text-sm text-muted-foreground">
                        Test normal certificate recording flow
                      </div>
                    </div>
                  </Button>
                  
                  <Button variant="outline" className="h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Network Congestion</div>
                      <div className="text-sm text-muted-foreground">
                        Simulate high gas fees and delays
                      </div>
                    </div>
                  </Button>
                  
                  <Button variant="outline" className="h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Transaction Failure</div>
                      <div className="text-sm text-muted-foreground">
                        Test error handling and retry logic
                      </div>
                    </div>
                  </Button>
                  
                  <Button variant="outline" className="h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Proof Validation</div>
                      <div className="text-sm text-muted-foreground">
                        Test cryptographic proof generation
                      </div>
                    </div>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Performance Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">3.2s</div>
                  <div className="text-sm text-muted-foreground">Avg Recording Time</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">98.5%</div>
                  <div className="text-sm text-muted-foreground">Success Rate</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">$0.002</div>
                  <div className="text-sm text-muted-foreground">Avg Gas Cost</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">1.8s</div>
                  <div className="text-sm text-muted-foreground">Verification Time</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};