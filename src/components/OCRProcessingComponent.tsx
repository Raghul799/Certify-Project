// OCR Processing Component
// Interactive interface for certificate OCR processing with real-time feedback

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileText, 
  Eye, 
  Brain, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Download,
  RefreshCw,
  Zap,
  Search,
  User,
  GraduationCap,
  Calendar,
  Award,
  School
} from 'lucide-react';
import { useOCR, useBatchOCR } from '@/hooks/useOCR';
import { formatConfidence, getConfidenceColor, isHighConfidence } from '@/lib/ocrService';
import type { ComprehensiveOCRResult } from '@/lib/ocrService';

interface OCRProcessingComponentProps {
  onOCRComplete?: (result: ComprehensiveOCRResult) => void;
  onDataExtracted?: (data: any) => void;
  defaultFile?: File;
  className?: string;
}

export default function OCRProcessingComponent({
  onOCRComplete,
  onDataExtracted,
  defaultFile,
  className = ''
}: OCRProcessingComponentProps) {
  const { ocrState, processImage, extractCertificateData, clearError, reset } = useOCR();
  const { batchOCRState, processBatch, reset: resetBatch } = useBatchOCR();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(defaultFile || null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [activeTab, setActiveTab] = useState('single');

  // Handle single file selection
  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      reset(); // Clear previous results
    }
  }, [reset]);

  // Handle multiple file selection
  const handleMultipleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
    resetBatch(); // Clear previous results
  }, [resetBatch]);

  // Process single image
  const handleProcessImage = useCallback(async () => {
    if (!selectedFile) return;

    try {
      const result = await processImage(selectedFile, {
        language: 'eng',
        confidenceThreshold: 60
      });
      
      if (result && onOCRComplete) {
        onOCRComplete(result);
      }
    } catch (error) {
      console.error('OCR processing failed:', error);
    }
  }, [selectedFile, processImage, onOCRComplete]);

  // Extract certificate data
  const handleExtractData = useCallback(async () => {
    if (!selectedFile) return;

    try {
      const data = await extractCertificateData(selectedFile, {
        language: 'eng',
        extractStructuredData: true
      });
      
      if (data && onDataExtracted) {
        onDataExtracted(data);
      }
    } catch (error) {
      console.error('Data extraction failed:', error);
    }
  }, [selectedFile, extractCertificateData, onDataExtracted]);

  // Process batch of files
  const handleProcessBatch = useCallback(async () => {
    if (selectedFiles.length === 0) return;

    try {
      await processBatch(selectedFiles, {
        language: 'eng',
        confidenceThreshold: 60
      });
    } catch (error) {
      console.error('Batch processing failed:', error);
    }
  }, [selectedFiles, processBatch]);

  // Download OCR results as JSON
  const handleDownloadResults = useCallback(() => {
    if (!ocrState.result) return;

    const data = {
      text: ocrState.result.text,
      confidence: ocrState.result.confidence,
      extractedData: ocrState.extractedData,
      processingTime: ocrState.result.processingTime,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ocr-results-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [ocrState.result, ocrState.extractedData]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center justify-center gap-2">
          <Brain className="h-6 w-6 text-blue-600" />
          OCR & Text Extraction
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Advanced optical character recognition for certificate processing
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="single">Single File</TabsTrigger>
          <TabsTrigger value="batch">Batch Processing</TabsTrigger>
        </TabsList>

        {/* Single File Processing */}
        <TabsContent value="single" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* File Input */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Select Certificate
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Selection */}
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="single-file-input"
                    />
                    <label htmlFor="single-file-input" className="cursor-pointer">
                      <FileText className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">
                        {selectedFile ? selectedFile.name : 'Choose certificate file'}
                      </p>
                    </label>
                  </div>

                  {/* File Info */}
                  {selectedFile && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{selectedFile.name}</p>
                          <p className="text-sm text-gray-600">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Badge>{selectedFile.type}</Badge>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={handleProcessImage}
                    disabled={!selectedFile || ocrState.isProcessing}
                    className="w-full"
                  >
                    {ocrState.isProcessing ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Eye className="h-4 w-4 mr-2" />
                    )}
                    Extract Text
                  </Button>
                  
                  <Button
                    onClick={handleExtractData}
                    disabled={!selectedFile || ocrState.isProcessing}
                    variant="outline"
                    className="w-full"
                  >
                    {ocrState.isProcessing ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4 mr-2" />
                    )}
                    Parse Data
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Processing Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Processing Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Progress */}
                {ocrState.isProcessing && ocrState.progress && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{ocrState.progress.message}</span>
                      <span>{ocrState.progress.progress}%</span>
                    </div>
                    <Progress value={ocrState.progress.progress} />
                  </div>
                )}

                {/* Error */}
                {ocrState.error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {ocrState.error}
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={clearError}
                        className="ml-2"
                      >
                        Dismiss
                      </Button>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Success */}
                {ocrState.result && !ocrState.isProcessing && (
                  <Alert>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800 dark:text-green-200">
                      Processing completed! Confidence: {formatConfidence(ocrState.result.confidence)}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Processing Stats */}
                {ocrState.result && (
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium">Processing Time</p>
                      <p className="text-gray-600">{ocrState.result.processingTime}ms</p>
                    </div>
                    <div>
                      <p className="font-medium">Text Length</p>
                      <p className="text-gray-600">{ocrState.result.text.length} chars</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Batch Processing */}
        <TabsContent value="batch" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Batch OCR Processing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* File Selection */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  onChange={handleMultipleFileSelect}
                  className="hidden"
                  id="batch-file-input"
                />
                <label htmlFor="batch-file-input" className="cursor-pointer">
                  <FileText className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    Select multiple certificate files
                  </p>
                </label>
              </div>

              {/* Selected Files */}
              {selectedFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="font-medium">Selected Files ({selectedFiles.length})</p>
                  <div className="max-h-24 overflow-y-auto space-y-1">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex justify-between text-xs p-2 bg-gray-50 rounded">
                        <span className="truncate">{file.name}</span>
                        <span className="text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(1)}MB
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Batch Progress */}
              {batchOCRState.isProcessing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing: {batchOCRState.currentFile}</span>
                    <span>{batchOCRState.completedFiles}/{batchOCRState.totalFiles}</span>
                  </div>
                  <Progress value={batchOCRState.progress} />
                </div>
              )}

              {/* Process Button */}
              <Button
                onClick={handleProcessBatch}
                disabled={selectedFiles.length === 0 || batchOCRState.isProcessing}
                className="w-full"
              >
                {batchOCRState.isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing {batchOCRState.completedFiles}/{batchOCRState.totalFiles}...
                  </>
                ) : (
                  <>
                    <Brain className="h-4 w-4 mr-2" />
                    Process {selectedFiles.length} Files
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Results Display */}
      {(ocrState.result || ocrState.extractedData) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                OCR Results
              </span>
              <div className="flex items-center gap-2">
                <Badge variant={isHighConfidence(ocrState.result?.confidence || 0) ? 'default' : 'secondary'}>
                  {formatConfidence(ocrState.result?.confidence || 0)} confidence
                </Badge>
                <Button variant="outline" size="sm" onClick={handleDownloadResults}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button variant="outline" size="sm" onClick={reset}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="extracted" className="space-y-4">
              <TabsList>
                <TabsTrigger value="extracted">Extracted Data</TabsTrigger>
                <TabsTrigger value="raw">Raw Text</TabsTrigger>
                <TabsTrigger value="analysis">Analysis</TabsTrigger>
              </TabsList>

              {/* Extracted Data */}
              <TabsContent value="extracted">
                {ocrState.extractedData ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <User className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium">Student Name</p>
                          <p className="text-sm">
                            {ocrState.extractedData.studentName || 'Not detected'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <School className="h-5 w-5 text-purple-600" />
                        <div>
                          <p className="font-medium">Institution</p>
                          <p className="text-sm">
                            {ocrState.extractedData.institutionName || 'Not detected'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <GraduationCap className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-medium">Course</p>
                          <p className="text-sm">
                            {ocrState.extractedData.courseName || 'Not detected'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <Award className="h-5 w-5 text-orange-600" />
                        <div>
                          <p className="font-medium">Degree Type</p>
                          <p className="text-sm">
                            {ocrState.extractedData.degreeType || 'Not detected'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                        <Calendar className="h-5 w-5 text-indigo-600" />
                        <div>
                          <p className="font-medium">Graduation Date</p>
                          <p className="text-sm">
                            {ocrState.extractedData.graduationDate 
                              ? ocrState.extractedData.graduationDate.toLocaleDateString()
                              : 'Not detected'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                        <Calendar className="h-5 w-5 text-teal-600" />
                        <div>
                          <p className="font-medium">Issue Date</p>
                          <p className="text-sm">
                            {ocrState.extractedData.issueDate 
                              ? ocrState.extractedData.issueDate.toLocaleDateString()
                              : 'Not detected'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-8">
                    No structured data extracted. Try using the "Parse Data" button.
                  </p>
                )}
              </TabsContent>

              {/* Raw Text */}
              <TabsContent value="raw">
                <ScrollArea className="h-64 w-full border rounded-lg p-4">
                  <pre className="text-sm whitespace-pre-wrap">
                    {ocrState.result?.text || 'No text extracted'}
                  </pre>
                </ScrollArea>
              </TabsContent>

              {/* Analysis */}
              <TabsContent value="analysis">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      {formatConfidence(ocrState.result?.confidence || 0)}
                    </p>
                    <p className="text-sm text-gray-600">Overall Confidence</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {ocrState.result?.words?.length || 0}
                    </p>
                    <p className="text-sm text-gray-600">Words Detected</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">
                      {ocrState.result?.lines?.length || 0}
                    </p>
                    <p className="text-sm text-gray-600">Lines Detected</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}