// File Upload System Test Component
// Comprehensive testing interface for the file upload functionality

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Eye,
  Download,
  Trash2,
  RefreshCw
} from 'lucide-react';
import CertificateFileUpload from '@/components/CertificateFileUpload';
import { useFileUpload, useBulkFileUpload } from '@/hooks/useFileUpload';
import { FileUploadService, formatFileSize } from '@/lib/fileUpload';
import type { UploadResult } from '@/lib/fileUpload';

export default function FileUploadTestPage() {
  const { uploadState, validationState, reset } = useFileUpload();
  const { bulkUploadState, uploadFiles: uploadBulkFiles, reset: resetBulk } = useBulkFileUpload();
  
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [bulkFiles, setBulkFiles] = useState<File[]>([]);

  const handleSingleUploadSuccess = (result: UploadResult) => {
    setUploadResults(prev => [...prev, result]);
  };

  const handleSingleUploadError = (error: string) => {
    console.error('Single upload error:', error);
  };

  const handleBulkFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setBulkFiles(files);
  };

  const handleStartBulkUpload = async () => {
    if (bulkFiles.length === 0) return;

    const results = await uploadBulkFiles(bulkFiles);
    setUploadResults(prev => [...prev, ...results]);
    setBulkFiles([]);
  };

  const handleViewFile = (result: UploadResult) => {
    if (result.fileUrl) {
      window.open(result.fileUrl, '_blank');
    }
  };

  const handleDownloadFile = async (result: UploadResult) => {
    if (!result.filePath) return;

    try {
      const downloadResult = await FileUploadService.getDownloadUrl(result.filePath);
      if (downloadResult.success && downloadResult.data) {
        const link = document.createElement('a');
        link.href = downloadResult.data;
        link.download = result.metadata?.originalName || 'certificate';
        link.click();
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDeleteFile = async (result: UploadResult, index: number) => {
    if (!result.filePath) return;

    try {
      const deleteResult = await FileUploadService.deleteFile(result.filePath);
      if (deleteResult.success) {
        setUploadResults(prev => prev.filter((_, i) => i !== index));
      }
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const clearAllResults = () => {
    setUploadResults([]);
    reset();
    resetBulk();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            File Upload System Test
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Comprehensive testing interface for the certificate file upload system.
            Test single file uploads, bulk uploads, validation, and file management.
          </p>
        </div>

        <Tabs defaultValue="single" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="single">Single Upload</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Upload</TabsTrigger>
            <TabsTrigger value="results">Upload Results</TabsTrigger>
          </TabsList>

          {/* Single File Upload Tab */}
          <TabsContent value="single" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <CertificateFileUpload
                onUploadSuccess={handleSingleUploadSuccess}
                onUploadError={handleSingleUploadError}
                maxFiles={1}
              />

              {/* Upload Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Upload Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Validation State */}
                  {validationState.isValidating && (
                    <Alert>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <AlertDescription>Validating file...</AlertDescription>
                    </Alert>
                  )}
                  
                  {validationState.validation && !validationState.validation.isValid && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{validationState.validation.message}</AlertDescription>
                    </Alert>
                  )}

                  {validationState.validation && validationState.validation.isValid && (
                    <Alert>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription>File validation passed</AlertDescription>
                    </Alert>
                  )}

                  {/* Upload Progress */}
                  {uploadState.isUploading && uploadState.progress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{uploadState.progress.message}</span>
                        <span>{uploadState.progress.progress}%</span>
                      </div>
                      <Progress value={uploadState.progress.progress} />
                    </div>
                  )}

                  {/* Upload Error */}
                  {uploadState.error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{uploadState.error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Upload Result */}
                  {uploadState.result && (
                    <Alert className={uploadState.result.success ? "border-green-200 bg-green-50 dark:bg-green-900/20" : undefined}>
                      {uploadState.result.success ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4" />
                      )}
                      <AlertDescription>
                        {uploadState.result.success 
                          ? `Upload successful! File: ${uploadState.result.metadata?.originalName}`
                          : `Upload failed: ${uploadState.result.error}`
                        }
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Bulk Upload Tab */}
          <TabsContent value="bulk" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Bulk Upload
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={handleBulkFileSelect}
                      className="hidden"
                      id="bulk-upload"
                    />
                    <label htmlFor="bulk-upload" className="cursor-pointer">
                      <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Select multiple files for bulk upload</p>
                    </label>
                  </div>

                  {bulkFiles.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-medium">Selected Files ({bulkFiles.length})</p>
                      <div className="max-h-32 overflow-y-auto space-y-1">
                        {bulkFiles.map((file, index) => (
                          <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                            <span className="truncate">{file.name}</span>
                            <span className="text-gray-500">{formatFileSize(file.size)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button 
                    onClick={handleStartBulkUpload}
                    disabled={bulkFiles.length === 0 || bulkUploadState.isUploading}
                    className="w-full"
                  >
                    {bulkUploadState.isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      `Upload ${bulkFiles.length} Files`
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Bulk Upload Progress */}
              <Card>
                <CardHeader>
                  <CardTitle>Bulk Upload Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bulkUploadState.isUploading && (
                    <>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Overall Progress</span>
                          <span>{bulkUploadState.completedFiles}/{bulkUploadState.totalFiles}</span>
                        </div>
                        <Progress value={bulkUploadState.progress} />
                      </div>
                      
                      {bulkUploadState.currentFile && (
                        <p className="text-sm text-gray-600">
                          Currently uploading: {bulkUploadState.currentFile}
                        </p>
                      )}
                    </>
                  )}

                  {bulkUploadState.errors.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-medium text-red-600">Upload Errors:</p>
                      <div className="max-h-24 overflow-y-auto space-y-1">
                        {bulkUploadState.errors.map((error, index) => (
                          <div key={index} className="text-xs text-red-600 p-2 bg-red-50 rounded">
                            {error.filename}: {error.error}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!bulkUploadState.isUploading && bulkUploadState.results.length > 0 && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        Bulk upload completed! {bulkUploadState.results.filter(r => r.success).length} successful, {bulkUploadState.errors.length} failed
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Upload Results ({uploadResults.length})</span>
                  <Button variant="outline" onClick={clearAllResults} disabled={uploadResults.length === 0}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Clear All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {uploadResults.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    No uploads yet. Use the Single Upload or Bulk Upload tabs to test the system.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {uploadResults.map((result, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {result.success ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-red-600" />
                          )}
                          <div>
                            <p className="font-medium">
                              {result.metadata?.originalName || `File ${index + 1}`}
                            </p>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              {result.metadata?.size && (
                                <span>{formatFileSize(result.metadata.size)}</span>
                              )}
                              {result.metadata?.type && (
                                <Badge variant="outline">{result.metadata.type}</Badge>
                              )}
                              {result.success && (
                                <Badge variant="default">Uploaded</Badge>
                              )}
                              {!result.success && (
                                <Badge variant="destructive">Failed</Badge>
                              )}
                            </div>
                            {!result.success && result.error && (
                              <p className="text-xs text-red-600 mt-1">{result.error}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          {result.success && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewFile(result)}
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownloadFile(result)}
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteFile(result, index)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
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