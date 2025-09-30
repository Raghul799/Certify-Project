// OCR System Test Page
// Comprehensive testing interface for OCR and text extraction functionality

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Brain, 
  FileText, 
  Zap, 
  TestTube, 
  CheckCircle, 
  AlertCircle,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import OCRProcessingComponent from '@/components/OCRProcessingComponent';
import { formatConfidence, getConfidenceColor } from '@/lib/ocrService';
import type { ComprehensiveOCRResult } from '@/lib/ocrService';
import type { ExtractedCertificateData } from '@/types/certificate';

interface TestResult {
  id: string;
  filename: string;
  timestamp: Date;
  ocrResult?: ComprehensiveOCRResult;
  extractedData?: ExtractedCertificateData;
  processingTime: number;
  success: boolean;
  error?: string;
}

export default function OCRTestPage() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);

  // Handle OCR completion
  const handleOCRComplete = (result: ComprehensiveOCRResult) => {
    const testResult: TestResult = {
      id: `test-${Date.now()}`,
      filename: 'Unknown file',
      timestamp: new Date(),
      ocrResult: result,
      processingTime: result.processingTime,
      success: true
    };

    setTestResults(prev => [testResult, ...prev]);
    setSelectedResult(testResult);
  };

  // Handle data extraction completion
  const handleDataExtracted = (data: ExtractedCertificateData) => {
    if (selectedResult) {
      const updatedResult = {
        ...selectedResult,
        extractedData: data
      };
      
      setTestResults(prev => 
        prev.map(result => result.id === selectedResult.id ? updatedResult : result)
      );
      setSelectedResult(updatedResult);
    }
  };

  // Clear all test results
  const clearResults = () => {
    setTestResults([]);
    setSelectedResult(null);
  };

  // Export test results
  const exportResults = () => {
    const exportData = {
      testSummary: {
        totalTests: testResults.length,
        successfulTests: testResults.filter(r => r.success).length,
        averageProcessingTime: testResults.reduce((sum, r) => sum + r.processingTime, 0) / testResults.length,
        timestamp: new Date().toISOString()
      },
      results: testResults.map(result => ({
        filename: result.filename,
        success: result.success,
        processingTime: result.processingTime,
        confidence: result.ocrResult?.confidence,
        textLength: result.ocrResult?.text.length,
        extractedData: result.extractedData,
        error: result.error
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ocr-test-results-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Get test statistics
  const getTestStats = () => {
    const total = testResults.length;
    const successful = testResults.filter(r => r.success).length;
    const avgTime = total > 0 ? testResults.reduce((sum, r) => sum + r.processingTime, 0) / total : 0;
    const avgConfidence = testResults.filter(r => r.ocrResult).reduce((sum, r) => sum + (r.ocrResult?.confidence || 0), 0) / Math.max(1, testResults.filter(r => r.ocrResult).length);

    return { total, successful, avgTime, avgConfidence };
  };

  const stats = getTestStats();

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center justify-center gap-2">
            <Brain className="h-8 w-8 text-blue-600" />
            OCR System Test Lab
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Comprehensive testing interface for optical character recognition and certificate data extraction.
            Test processing accuracy, performance, and data parsing capabilities.
          </p>
        </div>

        {/* Test Statistics */}
        {testResults.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-sm text-gray-600">Total Tests</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.successful}</div>
                <div className="text-sm text-gray-600">Successful</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{Math.round(stats.avgTime)}ms</div>
                <div className="text-sm text-gray-600">Avg Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className={`text-2xl font-bold ${getConfidenceColor(stats.avgConfidence)}`}>
                  {formatConfidence(stats.avgConfidence)}
                </div>
                <div className="text-sm text-gray-600">Avg Confidence</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="testing" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="testing">OCR Testing</TabsTrigger>
            <TabsTrigger value="results">Test Results ({testResults.length})</TabsTrigger>
            <TabsTrigger value="analysis">Performance Analysis</TabsTrigger>
          </TabsList>

          {/* OCR Testing Tab */}
          <TabsContent value="testing" className="space-y-6">
            <OCRProcessingComponent 
              onOCRComplete={handleOCRComplete}
              onDataExtracted={handleDataExtracted}
              className="max-w-none"
            />
          </TabsContent>

          {/* Test Results Tab */}
          <TabsContent value="results" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <TestTube className="h-5 w-5" />
                    Test Results History
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={exportResults} disabled={testResults.length === 0}>
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                    <Button variant="outline" onClick={clearResults} disabled={testResults.length === 0}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {testResults.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900 dark:text-gray-100">No test results yet</p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Use the OCR Testing tab to process certificate files and see results here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {testResults.map((result) => (
                      <div 
                        key={result.id} 
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedResult?.id === result.id 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setSelectedResult(result)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {result.success ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-red-600" />
                            )}
                            <div>
                              <p className="font-medium">{result.filename}</p>
                              <p className="text-sm text-gray-600">
                                {result.timestamp.toLocaleTimeString()} • {result.processingTime}ms
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {result.ocrResult && (
                              <Badge variant={result.ocrResult.confidence > 70 ? 'default' : 'secondary'}>
                                {formatConfidence(result.ocrResult.confidence)}
                              </Badge>
                            )}
                            {result.extractedData && (
                              <Badge variant="outline">Parsed</Badge>
                            )}
                            <Badge variant={result.success ? 'default' : 'destructive'}>
                              {result.success ? 'Success' : 'Failed'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Selected Result Details */}
            {selectedResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Test Result Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="extracted" className="space-y-4">
                    <TabsList>
                      <TabsTrigger value="extracted">Extracted Data</TabsTrigger>
                      <TabsTrigger value="raw">Raw Text</TabsTrigger>
                      <TabsTrigger value="metadata">Metadata</TabsTrigger>
                    </TabsList>

                    <TabsContent value="extracted">
                      {selectedResult.extractedData ? (
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">Student Name</p>
                              <p className="text-sm">{selectedResult.extractedData.studentName || 'Not detected'}</p>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">Institution</p>
                              <p className="text-sm">{selectedResult.extractedData.institutionName || 'Not detected'}</p>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">Course</p>
                              <p className="text-sm">{selectedResult.extractedData.courseName || 'Not detected'}</p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">Degree Type</p>
                              <p className="text-sm">{selectedResult.extractedData.degreeType || 'Not detected'}</p>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">Graduation Date</p>
                              <p className="text-sm">
                                {selectedResult.extractedData.graduationDate 
                                  ? selectedResult.extractedData.graduationDate.toLocaleDateString() 
                                  : 'Not detected'}
                              </p>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">Confidence</p>
                              <p className="text-sm">{formatConfidence(selectedResult.extractedData.confidence)}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-center text-gray-500 py-8">No structured data available for this result.</p>
                      )}
                    </TabsContent>

                    <TabsContent value="raw">
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <pre className="text-sm whitespace-pre-wrap max-h-64 overflow-y-auto">
                          {selectedResult.ocrResult?.text || 'No text available'}
                        </pre>
                      </div>
                    </TabsContent>

                    <TabsContent value="metadata">
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="p-4 border rounded-lg text-center">
                          <p className="text-xl font-bold text-blue-600">{selectedResult.processingTime}ms</p>
                          <p className="text-sm text-gray-600">Processing Time</p>
                        </div>
                        <div className="p-4 border rounded-lg text-center">
                          <p className="text-xl font-bold text-green-600">
                            {selectedResult.ocrResult?.words?.length || 0}
                          </p>
                          <p className="text-sm text-gray-600">Words Detected</p>
                        </div>
                        <div className="p-4 border rounded-lg text-center">
                          <p className="text-xl font-bold text-purple-600">
                            {selectedResult.ocrResult?.text?.length || 0}
                          </p>
                          <p className="text-sm text-gray-600">Characters</p>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Performance Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {testResults.length > 0 ? (
                  <div className="space-y-6">
                    {/* Processing Time Distribution */}
                    <div>
                      <h3 className="font-medium mb-3">Processing Time Distribution</h3>
                      <div className="space-y-2">
                        {testResults.slice(0, 10).map((result, index) => (
                          <div key={result.id} className="flex items-center gap-3">
                            <div className="w-16 text-sm">{result.processingTime}ms</div>
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${(result.processingTime / Math.max(...testResults.map(r => r.processingTime))) * 100}%` }}
                              />
                            </div>
                            <div className="text-sm text-gray-600">{result.filename}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Confidence Distribution */}
                    <div>
                      <h3 className="font-medium mb-3">Confidence Score Distribution</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-4 border rounded-lg">
                          <p className="text-2xl font-bold text-green-600">
                            {testResults.filter(r => (r.ocrResult?.confidence || 0) >= 80).length}
                          </p>
                          <p className="text-sm text-gray-600">High (≥80%)</p>
                        </div>
                        <div className="text-center p-4 border rounded-lg">
                          <p className="text-2xl font-bold text-yellow-600">
                            {testResults.filter(r => {
                              const conf = r.ocrResult?.confidence || 0;
                              return conf >= 60 && conf < 80;
                            }).length}
                          </p>
                          <p className="text-sm text-gray-600">Medium (60-79%)</p>
                        </div>
                        <div className="text-center p-4 border rounded-lg">
                          <p className="text-2xl font-bold text-red-600">
                            {testResults.filter(r => (r.ocrResult?.confidence || 0) < 60).length}
                          </p>
                          <p className="text-sm text-gray-600">Low (&lt;60%)</p>
                        </div>
                      </div>
                    </div>

                    {/* Success Rate */}
                    <div>
                      <h3 className="font-medium mb-3">Overall Performance</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg">
                          <p className="text-lg font-bold">Success Rate</p>
                          <p className="text-3xl font-bold text-green-600">
                            {Math.round((stats.successful / stats.total) * 100)}%
                          </p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <p className="text-lg font-bold">Data Extraction Rate</p>
                          <p className="text-3xl font-bold text-blue-600">
                            {Math.round((testResults.filter(r => r.extractedData).length / stats.total) * 100)}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900 dark:text-gray-100">No performance data</p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Process some certificates to see performance analytics here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}