import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import {
  Shield,
  FileText,
  Upload,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Activity,
  Download
} from 'lucide-react';
import { FraudDetectionComponent } from './FraudDetectionComponent';
import { useBatchFraudDetection } from '../hooks/useFraudDetection';
import { useFileUpload } from '../hooks/useFileUpload';
import { useOCR } from '../hooks/useOCR';
import { ExtractedCertificateData } from '../types/certificate';
import { FraudAnalysisResult } from '../lib/fraudDetectionService';

interface TestResult {
  id: string;
  filename: string;
  ocrResult: ExtractedCertificateData | null;
  fraudResult: FraudAnalysisResult | null;
  error: string | null;
  processingTime: number;
}

export const FraudDetectionTestPage: React.FC = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  
  const batchFraud = useBatchFraudDetection();
  const fileUpload = useFileUpload();
  const ocr = useOCR();

  const handleFileUpload = async (files: FileList) => {
    if (!files.length) return;

    setIsRunningTests(true);
    const newResults: TestResult[] = [];

    for (const file of Array.from(files)) {
      const testId = `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      try {
        const startTime = Date.now();
        
        // Upload file
        const uploadResult = await fileUpload.uploadFile(file);
        if (!uploadResult.success || !uploadResult.fileUrl) {
          throw new Error('File upload failed');
        }

        // Perform OCR
        const ocrResult = await ocr.extractCertificateData(file);
        if (!ocrResult) {
          throw new Error('OCR processing failed');
        }

        const processingTime = Date.now() - startTime;
        
        const result: TestResult = {
          id: testId,
          filename: file.name,
          ocrResult,
          fraudResult: null, // Will be set by fraud analysis
          error: null,
          processingTime
        };

        newResults.push(result);
        setTestResults(prev => [...prev, result]);

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Processing failed';
        const result: TestResult = {
          id: testId,
          filename: file.name,
          ocrResult: null,
          fraudResult: null,
          error: errorMessage,
          processingTime: 0
        };

        newResults.push(result);
        setTestResults(prev => [...prev, result]);
      }
    }

    // Run batch fraud analysis for successful OCR results
    const validResults = newResults.filter(r => r.ocrResult && !r.error);
    if (validResults.length > 0) {
      try {
        const certificates = validResults.map(result => ({
          id: result.id,
          data: result.ocrResult!,
          rawText: result.ocrResult!.rawText || ''
        }));

        const { results: fraudResults } = await batchFraud.analyzeBatch(certificates);
        
        // Update test results with fraud analysis
        setTestResults(prev => prev.map(result => {
          const fraudResult = fraudResults.get(result.id);
          return fraudResult ? { ...result, fraudResult } : result;
        }));
        
      } catch (error) {
        console.error('Batch fraud analysis failed:', error);
      }
    }

    setIsRunningTests(false);
  };

  const clearResults = () => {
    setTestResults([]);
    setSelectedResult(null);
    batchFraud.reset();
  };

  const exportResults = () => {
    const exportData = testResults.map(result => ({
      filename: result.filename,
      processingTime: result.processingTime,
      hasError: !!result.error,
      error: result.error,
      authenticity_score: result.fraudResult?.overallScore || 0,
      risk_level: result.fraudResult?.riskLevel || 'unknown',
      fraud_indicators: result.fraudResult?.indicators.length || 0,
      auth_markers: result.fraudResult?.authenticityMarkers.filter(m => m.present).length || 0,
      recommendations: result.fraudResult?.recommendations.length || 0
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraud-detection-test-results-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getOverallStats = () => {
    const total = testResults.length;
    const successful = testResults.filter(r => r.fraudResult && !r.error).length;
    const failed = testResults.filter(r => r.error).length;
    const avgProcessingTime = testResults.length > 0 
      ? testResults.reduce((sum, r) => sum + r.processingTime, 0) / testResults.length
      : 0;
    
    const riskDistribution = {
      'very-low': 0,
      'low': 0,
      'medium': 0,
      'high': 0,
      'very-high': 0
    };
    
    testResults.forEach(result => {
      if (result.fraudResult) {
        riskDistribution[result.fraudResult.riskLevel]++;
      }
    });

    const avgAuthenticityScore = testResults
      .filter(r => r.fraudResult)
      .reduce((sum, r, _, arr) => sum + (r.fraudResult!.overallScore / arr.length), 0);

    return {
      total,
      successful,
      failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      avgProcessingTime,
      avgAuthenticityScore,
      riskDistribution
    };
  };

  const stats = getOverallStats();

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center space-x-3">
            <Shield className="h-8 w-8 text-blue-600" />
            <span>Fraud Detection Test Lab</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Test and analyze fraud detection capabilities with multiple certificates
          </p>
        </div>
        <div className="flex space-x-2">
          {testResults.length > 0 && (
            <Button variant="outline" onClick={exportResults}>
              <Download className="h-4 w-4 mr-2" />
              Export Results
            </Button>
          )}
          <Button variant="outline" onClick={clearResults}>
            Clear All
          </Button>
        </div>
      </div>

      <Tabs defaultValue="upload" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="upload">Upload & Test</TabsTrigger>
          <TabsTrigger value="results">Test Results ({testResults.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="single">Single Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5" />
                <span>Batch Upload & Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                  className="hidden"
                  id="batch-upload"
                  disabled={isRunningTests}
                />
                <label htmlFor="batch-upload" className="cursor-pointer">
                  {isRunningTests ? (
                    <div className="space-y-4">
                      <Activity className="h-12 w-12 mx-auto text-blue-500 animate-pulse" />
                      <div>
                        <p className="text-lg font-medium">Processing Files...</p>
                        <p className="text-sm text-muted-foreground">
                          This may take a few moments
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                      <div>
                        <p className="text-lg font-medium">Upload Certificate Files</p>
                        <p className="text-sm text-muted-foreground">
                          Select multiple PDF, JPG, PNG, or WebP files to analyze
                        </p>
                      </div>
                      <Button className="mt-4">
                        Choose Files
                      </Button>
                    </div>
                  )}
                </label>
              </div>

              {(batchFraud.isAnalyzing || isRunningTests) && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Overall Progress</span>
                    <span className="text-sm text-muted-foreground">
                      {Math.round((testResults.filter(r => r.fraudResult || r.error).length / Math.max(testResults.length, 1)) * 100)}%
                    </span>
                  </div>
                  <Progress 
                    value={(testResults.filter(r => r.fraudResult || r.error).length / Math.max(testResults.length, 1)) * 100} 
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {testResults.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Quick Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">Total Files</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{stats.successful}</div>
                    <div className="text-xs text-muted-foreground">Analyzed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
                    <div className="text-xs text-muted-foreground">Failed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">
                      {Math.round(stats.avgProcessingTime)}ms
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Time</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {Math.round(stats.successRate)}%
                    </div>
                    <div className="text-xs text-muted-foreground">Success Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent>
              {testResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No test results yet. Upload files to get started.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {testResults.map((result) => (
                    <div
                      key={result.id}
                      className="border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => setSelectedResult(result)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {result.error ? (
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                          ) : result.fraudResult ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <Activity className="h-5 w-5 text-blue-500 animate-pulse" />
                          )}
                          <div>
                            <p className="font-medium text-sm">{result.filename}</p>
                            <p className="text-xs text-muted-foreground">
                              Processed in {result.processingTime}ms
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {result.fraudResult && (
                            <>
                              <Badge variant="outline" className="text-xs">
                                {Math.round(result.fraudResult.overallScore)}% authentic
                              </Badge>
                              <Badge 
                                variant={result.fraudResult.riskLevel === 'very-high' || result.fraudResult.riskLevel === 'high' ? 'destructive' : 'secondary'} 
                                className="text-xs"
                              >
                                {result.fraudResult.riskLevel}
                              </Badge>
                            </>
                          )}
                          {result.error && (
                            <Badge variant="destructive" className="text-xs">
                              Error
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {selectedResult && (
            <Card>
              <CardHeader>
                <CardTitle>Detailed Results: {selectedResult.filename}</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedResult.error ? (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {selectedResult.error}
                    </AlertDescription>
                  </Alert>
                ) : selectedResult.ocrResult ? (
                  <FraudDetectionComponent
                    data={selectedResult.ocrResult}
                    rawText={selectedResult.ocrResult.rawText}
                    autoAnalyze={true}
                  />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 animate-pulse" />
                    <p>Processing...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Success Metrics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Success Rate</span>
                      <span className="text-sm font-medium">{Math.round(stats.successRate)}%</span>
                    </div>
                    <Progress value={stats.successRate} />
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.successful}</div>
                    <div className="text-xs text-muted-foreground">out of {stats.total} files</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round(stats.avgProcessingTime)}ms
                    </div>
                    <div className="text-xs text-muted-foreground">Average Processing Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {Math.round(stats.avgAuthenticityScore)}%
                    </div>
                    <div className="text-xs text-muted-foreground">Average Authenticity Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Risk Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(stats.riskDistribution).map(([level, count]) => (
                    <div key={level} className="flex justify-between items-center">
                      <span className="text-sm capitalize">{level.replace('-', ' ')}</span>
                      <Badge variant="outline" className="text-xs">
                        {count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="single">
          <FraudDetectionComponent />
        </TabsContent>
      </Tabs>
    </div>
  );
};