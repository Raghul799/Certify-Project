import { useState, useCallback } from 'react';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, Camera, Loader2, Shield, X, Brain, AlertTriangle, XCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AppLayout } from '@/components/AppLayout';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useOCR } from '@/hooks/useOCR';
import { useFraudDetection } from '@/hooks/useFraudDetection';
import { FileValidator, formatFileSize } from '@/lib/fileUpload';
import type { UploadResult } from '@/lib/fileUpload';
import type { ComprehensiveOCRResult } from '@/lib/ocrService';
import { MAX_FILE_SIZE } from '@/types/certificate';
import OCRProcessingComponent from '@/components/OCRProcessingComponent';
import { FraudDetectionComponent } from '@/components/FraudDetectionComponent';

interface UploadProps {
  userRole?: 'student' | 'university' | 'employer' | 'admin';
}

export default function Upload({ userRole = 'student' }: UploadProps) {
  const { uploadState, uploadFile, validateFile, validationState, reset } = useFileUpload();
  const { ocrState, processImage, extractCertificateData } = useOCR();
  const { isAnalyzing: isAnalyzingFraud, result: fraudResult, analyzeCertificate } = useFraudDetection();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [ocrResult, setOCRResult] = useState<ComprehensiveOCRResult | null>(null);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [dragActive, setDragActive] = useState(false);
  const [currentStage, setCurrentStage] = useState<'upload' | 'ocr' | 'fraud' | 'complete'>('upload');

  // Map upload progress to verification steps
  const getVerificationSteps = () => {
    const steps = {
      upload: false,
      ocr: false,
      parsing: false,
      fraud: false,
      blockchain: false
    };

    // Upload stage
    if (uploadState.progress && uploadState.progress.progress >= 20) {
      steps.upload = true;
    }

    // OCR stage
    if (currentStage === 'ocr' || currentStage === 'fraud' || ocrResult) {
      steps.upload = true;
      steps.ocr = ocrState.progress ? ocrState.progress.progress >= 50 : !!ocrResult;
    }

    // Parsing stage
    if (extractedData) {
      steps.upload = true;
      steps.ocr = true;
      steps.parsing = true;
    }

    // Fraud detection stage
    if (currentStage === 'fraud' || fraudResult) {
      steps.upload = true;
      steps.ocr = true;
      steps.parsing = true;
      steps.fraud = !!fraudResult;
    }

    // Complete stage
    if (currentStage === 'complete') {
      steps.upload = true;
      steps.ocr = true;
      steps.parsing = true;
      steps.fraud = !!fraudResult;
      steps.blockchain = true; // Mock for now
    }

    return steps;
  };

  const verificationSteps = getVerificationSteps();

  // Get overall progress percentage
  const getOverallProgress = () => {
    if (currentStage === 'upload') {
      return uploadState.progress?.progress || 0;
    } else if (currentStage === 'ocr') {
      return 50 + ((ocrState.progress?.progress || 0) * 0.4); // 50-90%
    } else if (currentStage === 'complete') {
      return 100;
    }
    return 0;
  };

  // Get current progress message
  const getCurrentProgressMessage = () => {
    if (uploadState.isUploading && uploadState.progress) {
      return uploadState.progress.message;
    } else if (ocrState.isProcessing && ocrState.progress) {
      return ocrState.progress.message;
    } else if (currentStage === 'complete') {
      return 'Certificate processing completed successfully!';
    }
    return '';
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadResult(null);
      reset();
      
      // Validate file immediately
      await validateFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      setUploadResult(null);
      reset();
      
      // Validate file immediately
      await validateFile(file);
    }
  };

  const handleStartVerification = async () => {
    if (!selectedFile) return;

    try {
      const result = await uploadFile(selectedFile);
      setUploadResult(result);
      
      if (result.success) {
        setCurrentStage('ocr');
        // Automatically start OCR processing after successful upload
        handleProcessOCR();
      }
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  const handleProcessOCR = async () => {
    if (!selectedFile) return;

    try {
      // First extract raw text
      const ocrResult = await processImage(selectedFile, {
        language: 'eng',
        confidenceThreshold: 60
      });
      
      if (ocrResult) {
        setOCRResult(ocrResult);
        
        // Then extract structured data
        const data = await extractCertificateData(selectedFile, {
          language: 'eng',
          extractStructuredData: true
        });
        
        if (data) {
          setExtractedData(data);
          setCurrentStage('fraud');
          
          // Automatically start fraud detection
          await handleFraudDetection(data, ocrResult.text || data.rawText);
        }
      }
    } catch (error) {
      console.error('OCR processing failed:', error);
    }
  };

  const handleFraudDetection = async (extractedData: any, rawText: string) => {
    try {
      await analyzeCertificate(extractedData, rawText);
      setCurrentStage('complete');
    } catch (error) {
      console.error('Fraud detection failed:', error);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadResult(null);
    setOCRResult(null);
    setExtractedData(null);
    setCurrentStage('upload');
    reset();
  };

  const getFileStatus = () => {
    if (uploadResult) {
      return uploadResult.success ? 'success' : 'error';
    }
    if (uploadState.isUploading) {
      return 'uploading';
    }
    if (validationState.validation && !validationState.validation.isValid) {
      return 'invalid';
    }
    if (selectedFile) {
      return 'ready';
    }
    return 'none';
  };

  const fileStatus = getFileStatus();

  return (
    <AppLayout userRole={userRole}>
      <div className="p-6 space-y-6">
        
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">
            {userRole === 'university' ? 'Issue Certificate' : 'Upload Certificate'}
          </h1>
          <p className="text-muted-foreground">
            {userRole === 'university' 
              ? 'Create and issue new academic certificates with blockchain verification'
              : 'Upload your academic certificate for instant verification and blockchain authentication'
            }
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          
          {/* Upload Section */}
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UploadIcon className="mr-2 h-5 w-5 text-primary" />
                Certificate Upload
              </CardTitle>
              <CardDescription>
                Supported formats: PDF, JPG, PNG (Max 10MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* File Upload Area */}
              <div 
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-smooth ${
                  dragActive 
                    ? 'border-primary bg-primary/5'
                    : fileStatus === 'invalid'
                    ? 'border-destructive bg-destructive/5'
                    : 'border-border hover:border-primary hover:bg-primary/5'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="certificate-upload"
                />
                <label htmlFor="certificate-upload" className="cursor-pointer">
                  <div className="space-y-4">
                    <div className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center ${
                      fileStatus === 'invalid' ? 'bg-destructive/20' : 'gradient-primary'
                    }`}>
                      {fileStatus === 'invalid' ? (
                        <AlertCircle className="h-6 w-6 text-destructive" />
                      ) : (
                        <UploadIcon className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-medium">
                        {selectedFile 
                          ? `Replace ${selectedFile.name}` 
                          : dragActive 
                          ? 'Drop your certificate here'
                          : 'Click to upload certificate'
                        }
                      </p>
                      <p className="text-sm text-muted-foreground">
                        PDF, JPG, PNG or WebP files up to {formatFileSize(MAX_FILE_SIZE)}
                      </p>
                    </div>
                  </div>
                </label>
              </div>

              {/* Selected File */}
              {selectedFile && (
                <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                  <FileText className="h-8 w-8 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)} • {selectedFile.type}
                    </p>
                    {validationState.validation && !validationState.validation.isValid && (
                      <p className="text-xs text-destructive mt-1">
                        {validationState.validation.message}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={
                      fileStatus === 'success' ? 'default' :
                      fileStatus === 'error' ? 'destructive' :
                      fileStatus === 'uploading' ? 'secondary' :
                      fileStatus === 'invalid' ? 'destructive' :
                      'secondary'
                    }>
                      {fileStatus === 'success' ? 'Uploaded' :
                       fileStatus === 'error' ? 'Failed' :
                       fileStatus === 'uploading' ? 'Processing' :
                       fileStatus === 'invalid' ? 'Invalid' :
                       'Ready'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveFile}
                      disabled={uploadState.isUploading}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button
                  onClick={handleStartVerification}
                  disabled={!selectedFile || uploadState.isUploading || (validationState.validation && !validationState.validation.isValid)}
                  className="flex-1 transition-bounce hover:shadow-medium"
                >
                  {uploadState.isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {uploadState.progress?.message || 'Processing...'}
                    </>
                  ) : uploadResult?.success ? (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Upload Complete
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Start Verification
                    </>
                  )}
                </Button>
                <Button variant="outline" size="icon" disabled={uploadState.isUploading}>
                  <Camera className="h-4 w-4" />
                </Button>
              </div>

            </CardContent>
          </Card>

          {/* Verification Progress */}
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                Verification Process
              </CardTitle>
              <CardDescription>
                Real-time processing status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Overall Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span>{getOverallProgress()}%</span>
                </div>
                <Progress value={getOverallProgress()} className="h-3" />
                {getCurrentProgressMessage() && (
                  <p className="text-xs text-muted-foreground">{getCurrentProgressMessage()}</p>
                )}
              </div>

              {/* Verification Steps */}
              <div className="space-y-4">
                {[
                  { key: 'upload', label: 'File Upload', desc: 'Secure file transfer and validation' },
                  { key: 'ocr', label: 'OCR Processing', desc: 'Text extraction and recognition' },
                  { key: 'parsing', label: 'Data Parsing', desc: 'Certificate information extraction' },
                  { key: 'fraud', label: 'Fraud Detection', desc: 'AI-powered authenticity check' },
                  { key: 'blockchain', label: 'Blockchain Verification', desc: 'Immutable record creation' }
                ].map((step) => (
                  <div key={step.key} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/30">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-smooth ${
                      verificationSteps[step.key as keyof typeof verificationSteps]
                        ? 'bg-success text-success-foreground'
                        : (uploadState.isUploading || ocrState.isProcessing) && 
                          ((step.key === 'upload' && uploadState.isUploading) ||
                           (step.key === 'ocr' && currentStage === 'ocr') ||
                           (step.key === 'parsing' && ocrState.isProcessing))
                        ? 'bg-warning text-warning-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {verificationSteps[step.key as keyof typeof verificationSteps] ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (uploadState.isUploading || ocrState.isProcessing) ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-current" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{step.label}</p>
                      <p className="text-xs text-muted-foreground">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Success/Error Messages */}
              {uploadResult?.success && currentStage === 'complete' && (
                <Alert className="border-success bg-success/10">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <AlertDescription className="text-success">
                    Certificate processing completed! Ready for verification.
                  </AlertDescription>
                </Alert>
              )}
              
              {(uploadState.error || ocrState.error) && (
                <Alert className="border-destructive bg-destructive/10">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  <AlertDescription className="text-destructive">
                    Error: {uploadState.error || ocrState.error}
                  </AlertDescription>
                </Alert>
              )}

              <>
              {/* Extracted Certificate Data */}
              {extractedData && (
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Brain className="h-4 w-4 text-blue-600" />
                    Extracted Certificate Data
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className={`p-3 rounded border ${
                      extractedData.studentName 
                        ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' 
                        : 'bg-muted/50 border-muted'
                    }`}>
                      <p className="font-medium">Student Name</p>
                      <p className={extractedData.studentName ? 'text-green-700 dark:text-green-300' : 'text-muted-foreground'}>
                        {extractedData.studentName || 'Not detected'}
                      </p>
                    </div>
                    
                    {extractedData.eventName && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-800">
                        <p className="font-medium text-blue-700 dark:text-blue-300">Event/Program</p>
                        <p className="text-blue-600 dark:text-blue-400">{extractedData.eventName}</p>
                      </div>
                    )}
                    
                    <div className={`p-3 rounded border ${
                      extractedData.institutionName 
                        ? 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800' 
                        : 'bg-muted/50 border-muted'
                    }`}>
                      <p className="font-medium">Institution</p>
                      <p className={extractedData.institutionName ? 'text-purple-700 dark:text-purple-300' : 'text-muted-foreground'}>
                        {extractedData.institutionName || 'Not detected'}
                      </p>
                    </div>
                    
                    <div className={`p-3 rounded border ${
                      extractedData.courseName 
                        ? 'bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-800' 
                        : 'bg-muted/50 border-muted'
                    }`}>
                      <p className="font-medium">Course/Program</p>
                      <p className={extractedData.courseName ? 'text-orange-700 dark:text-orange-300' : 'text-muted-foreground'}>
                        {extractedData.courseName || 'Not detected'}
                      </p>
                    </div>
                  </div>

                  {/* Universal Certificate Classification */}
                  {extractedData.universalCertificateType && (
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 rounded border border-indigo-200 dark:border-indigo-800">
                        <p className="font-medium text-indigo-700 dark:text-indigo-300">Certificate Type</p>
                        <p className="text-indigo-600 dark:text-indigo-400 capitalize">
                          {extractedData.universalCertificateType.replace('_', ' ')}
                        </p>
                      </div>
                      
                      {extractedData.eventCategory && (
                        <div className="p-3 bg-teal-50 dark:bg-teal-950/20 rounded border border-teal-200 dark:border-teal-800">
                          <p className="font-medium text-teal-700 dark:text-teal-300">Event Category</p>
                          <p className="text-teal-600 dark:text-teal-400 capitalize">
                            {extractedData.eventCategory}
                          </p>
                        </div>
                      )}
                      
                      {extractedData.organizationType && (
                        <div className="p-3 bg-pink-50 dark:bg-pink-950/20 rounded border border-pink-200 dark:border-pink-800">
                          <p className="font-medium text-pink-700 dark:text-pink-300">Organization Type</p>
                          <p className="text-pink-600 dark:text-pink-400 capitalize">
                            {extractedData.organizationType}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Zero-Error Validation Details */}
                  {extractedData.zeroErrorValidation && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded border border-slate-200 dark:border-slate-800">
                      <p className="font-medium text-slate-700 dark:text-slate-300 mb-2">Validation Status</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          {extractedData.zeroErrorValidation.conflictDetected ? (
                            <XCircle className="h-3 w-3 text-red-500" />
                          ) : (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          )}
                          <span>No Conflicts</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {extractedData.zeroErrorValidation.duplicateDetected ? (
                            <XCircle className="h-3 w-3 text-red-500" />
                          ) : (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          )}
                          <span>No Duplicates</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {extractedData.zeroErrorValidation.confidenceThresholdMet ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-500" />
                          )}
                          <span>Confidence Met</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {extractedData.zeroErrorValidation.humanLevelAccuracy ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-500" />
                          )}
                          <span>Human-Level Accuracy</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Processing Metadata */}
                  {extractedData.processingMetadata && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-950/20 rounded border border-gray-200 dark:border-gray-800">
                      <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Processing Details</p>
                      <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <div>
                          <span className="font-medium">Processing Time:</span>
                          <br />
                          {extractedData.processingMetadata.totalProcessingTime}ms
                        </div>
                        <div>
                          <span className="font-medium">Analysis Steps:</span>
                          <br />
                          {extractedData.processingMetadata.analysisSteps.length}
                        </div>
                        <div>
                          <span className="font-medium">Error Count:</span>
                          <br />
                          {extractedData.processingMetadata.errorCount}
                        </div>
                      </div>
                    </div>
                  )}
                    
                    <div className="p-3 rounded border bg-muted/50 border-muted">
                      <p className="font-medium">Degree Type</p>
                      <p className={extractedData.degreeType ? 'text-foreground' : 'text-muted-foreground'}>
                        {extractedData.degreeType || 'certificate'}
                      </p>
                    </div>
                    
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded border border-green-200 dark:border-green-800">
                    <p className="font-medium text-green-700 dark:text-green-300">AI Confidence</p>
                    <p className="text-green-600 dark:text-green-400">
                      {Math.round(extractedData.confidence || 0)}%
                    </p>
                  </div>
                </div>
              )}

              {/* Fraud Detection Results */}
              {fraudResult && (
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <AlertTriangle className={`h-4 w-4 ${
                      fraudResult.riskLevel === 'very-low' ? 'text-green-600' :
                      fraudResult.riskLevel === 'low' ? 'text-blue-600' :
                      fraudResult.riskLevel === 'medium' ? 'text-yellow-600' :
                      fraudResult.riskLevel === 'high' ? 'text-orange-600' :
                      'text-red-600'
                    }`} />
                    Fraud Detection Results
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="p-2 bg-muted/50 rounded">
                      <p className="font-medium">Authenticity Score</p>
                      <p className={`font-bold ${
                        fraudResult.overallScore >= 80 ? 'text-green-600' :
                        fraudResult.overallScore >= 60 ? 'text-yellow-600' : 
                        'text-red-600'
                      }`}>
                        {Math.round(fraudResult.overallScore)}%
                      </p>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <p className="font-medium">Risk Level</p>
                      <Badge variant={
                        fraudResult.riskLevel === 'very-high' || fraudResult.riskLevel === 'high' 
                          ? 'destructive' : 'secondary'
                      }>
                        {fraudResult.riskLevel.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <p className="font-medium">Fraud Indicators</p>
                      <p className="text-red-600 font-bold">{fraudResult.indicators.length}</p>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <p className="font-medium">Auth Markers</p>
                      <p className="text-green-600 font-bold">
                        {fraudResult.authenticityMarkers.filter(m => m.present).length}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              </>

            </CardContent>
          </Card>

        </div>

        {/* Security Features */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5 text-primary" />
              Security & Privacy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-success" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">End-to-End Encryption</h4>
                  <p className="text-xs text-muted-foreground">All files are encrypted during transfer and storage</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">Blockchain Immutable</h4>
                  <p className="text-xs text-muted-foreground">Verification records stored permanently on blockchain</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-warning/20 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4 text-warning" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">GDPR Compliant</h4>
                  <p className="text-xs text-muted-foreground">Personal data handled according to privacy regulations</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}