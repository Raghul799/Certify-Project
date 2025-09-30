// Advanced Certificate Upload Component
// Provides drag-and-drop file upload with comprehensive validation and progress tracking

import React, { useCallback, useState, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, CheckCircle, AlertCircle, FileText, Image, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  FileValidator, 
  FileUploadService, 
  type UploadProgress, 
  type UploadResult, 
  type FileValidationResult,
  formatFileSize,
  getFileIcon,
  isImageFile,
  isPDFFile
} from '@/lib/fileUpload';
import { useAuth } from '@/contexts/AuthContext';
import { 
  SUPPORTED_FILE_TYPES, 
  MAX_FILE_SIZE
} from '@/types/certificate';

interface FileUploadComponentProps {
  onUploadSuccess?: (result: UploadResult) => void;
  onUploadError?: (error: string) => void;
  certificateId?: string;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
}

interface FilePreview {
  file: File;
  id: string;
  preview?: string;
  validation: FileValidationResult;
  uploadProgress?: UploadProgress;
  uploadResult?: UploadResult;
}

export default function CertificateFileUpload({
  onUploadSuccess,
  onUploadError,
  certificateId,
  maxFiles = 1,
  disabled = false,
  className = ''
}: FileUploadComponentProps) {
  const { user } = useAuth();
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileIdCounter = useRef(0);

  // Create file preview
  const createFilePreview = useCallback(async (file: File): Promise<FilePreview> => {
    const id = `file-${++fileIdCounter.current}`;
    const validation = await FileValidator.validateFile(file);
    
    let preview: string | undefined;
    if (isImageFile(file) && validation.isValid) {
      preview = URL.createObjectURL(file);
    }

    return {
      file,
      id,
      preview,
      validation
    };
  }, []);

  // Handle file selection
  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: any[]) => {
    setDragActive(false);
    
    if (disabled) return;

    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const reasons = rejectedFiles.map(({ file, errors }) => 
        `${file.name}: ${errors.map((e: any) => e.message).join(', ')}`
      ).join('; ');
      onUploadError?.(`Some files were rejected: ${reasons}`);
    }

    // Process accepted files
    if (acceptedFiles.length > 0) {
      const newFilePreviews = await Promise.all(
        acceptedFiles.slice(0, maxFiles - files.length).map(createFilePreview)
      );

      setFiles(prev => [...prev, ...newFilePreviews].slice(0, maxFiles));
    }
  }, [disabled, maxFiles, files.length, createFilePreview, onUploadError]);

  // Dropzone configuration
  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
    open
  } = useDropzone({
    onDrop,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    maxFiles: maxFiles,
    maxSize: MAX_FILE_SIZE,
    disabled: disabled || isUploading,
    noClick: true, // We'll handle clicks manually
    noKeyboard: true
  });

  // Remove file from preview
  const removeFile = useCallback((fileId: string) => {
    setFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      // Revoke preview URLs to prevent memory leaks
      const removedFile = prev.find(f => f.id === fileId);
      if (removedFile?.preview) {
        URL.revokeObjectURL(removedFile.preview);
      }
      return updated;
    });
  }, []);

  // Upload files
  const uploadFiles = useCallback(async () => {
    if (!user || files.length === 0 || isUploading) return;
    
    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const filePreview = files[i];
        
        if (!filePreview.validation.isValid) {
          continue; // Skip invalid files
        }

        // Generate certificate ID if not provided
        const certId = certificateId || `cert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Update progress for this file
        const updateProgress = (progress: UploadProgress) => {
          setFiles(prev => prev.map(f => 
            f.id === filePreview.id ? { ...f, uploadProgress: progress } : f
          ));
        };

        // Upload the file
        const result = await FileUploadService.uploadFile(
          filePreview.file,
          user.id,
          certId,
          updateProgress
        );

        // Update file with result
        setFiles(prev => prev.map(f => 
          f.id === filePreview.id ? { ...f, uploadResult: result } : f
        ));

        if (result.success) {
          onUploadSuccess?.(result);
        } else {
          onUploadError?.(result.error || 'Upload failed');
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      onUploadError?.(errorMessage);
    } finally {
      setIsUploading(false);
    }
  }, [user, files, isUploading, certificateId, onUploadSuccess, onUploadError]);

  // Clear all files
  const clearFiles = useCallback(() => {
    files.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setFiles([]);
  }, [files]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      files.forEach(file => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, [files]);

  // Get dropzone styles
  const getDropzoneStyles = () => {
    let baseStyles = 'border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200';
    
    if (disabled || isUploading) {
      baseStyles += ' border-gray-300 bg-gray-50 cursor-not-allowed';
    } else if (isDragAccept) {
      baseStyles += ' border-green-400 bg-green-50 dark:bg-green-900/20';
    } else if (isDragReject) {
      baseStyles += ' border-red-400 bg-red-50 dark:bg-red-900/20';
    } else if (isDragActive || dragActive) {
      baseStyles += ' border-blue-400 bg-blue-50 dark:bg-blue-900/20';
    } else {
      baseStyles += ' border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500';
    }
    
    return baseStyles;
  };

  const hasValidFiles = files.some(f => f.validation.isValid);
  const hasInvalidFiles = files.some(f => !f.validation.isValid);
  const canUpload = hasValidFiles && !isUploading && user;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Certificate
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Dropzone */}
        <div {...getRootProps()} className={getDropzoneStyles()}>
          <input {...getInputProps()} />
          
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
              {isUploading ? (
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              ) : (
                <Upload className="h-8 w-8 text-gray-600 dark:text-gray-400" />
              )}
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                {isDragActive ? (
                  'Drop your files here'
                ) : (
                  'Drag & drop certificate files here'
                )}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                PDF, JPG, PNG or WebP files up to {formatFileSize(MAX_FILE_SIZE)}
              </p>
            </div>
            
            <Button 
              type="button"
              variant="outline" 
              onClick={open}
              disabled={disabled || isUploading}
              className="mx-auto"
            >
              Choose Files
            </Button>
          </div>
        </div>

        {/* File Previews */}
        {files.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Selected Files ({files.length})</h4>
              {files.length > 0 && !isUploading && (
                <Button variant="ghost" size="sm" onClick={clearFiles}>
                  Clear All
                </Button>
              )}
            </div>
            
            <div className="space-y-2">
              {files.map((filePreview) => (
                <FilePreviewItem 
                  key={filePreview.id}
                  filePreview={filePreview}
                  onRemove={() => removeFile(filePreview.id)}
                  disabled={isUploading}
                />
              ))}
            </div>
          </div>
        )}

        {/* Upload Actions */}
        {files.length > 0 && (
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {hasValidFiles && (
                <span>{files.filter(f => f.validation.isValid).length} valid file(s)</span>
              )}
              {hasInvalidFiles && (
                <span className="text-red-600 ml-2">
                  {files.filter(f => !f.validation.isValid).length} invalid file(s)
                </span>
              )}
            </div>
            
            <Button 
              onClick={uploadFiles}
              disabled={!canUpload}
              className="min-w-[120px]"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload {files.filter(f => f.validation.isValid).length} File(s)
                </>
              )}
            </Button>
          </div>
        )}

        {/* Supported formats info */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Supported formats:</strong> PDF documents and high-quality images (JPG, PNG, WebP).
            <br />
            <strong>Tips:</strong> Ensure text is clearly readable and the entire certificate is visible.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}

// File Preview Item Component
interface FilePreviewItemProps {
  filePreview: FilePreview;
  onRemove: () => void;
  disabled: boolean;
}

function FilePreviewItem({ filePreview, onRemove, disabled }: FilePreviewItemProps) {
  const { file, preview, validation, uploadProgress, uploadResult } = filePreview;
  
  const getStatusIcon = () => {
    if (uploadResult) {
      return uploadResult.success ? (
        <CheckCircle className="h-5 w-5 text-green-600" />
      ) : (
        <AlertCircle className="h-5 w-5 text-red-600" />
      );
    }
    
    if (uploadProgress && uploadProgress.stage !== 'complete') {
      return <Loader2 className="h-5 w-5 animate-spin text-blue-600" />;
    }
    
    if (!validation.isValid) {
      return <AlertCircle className="h-5 w-5 text-red-600" />;
    }
    
    return getFileIcon(file.type);
  };

  const getStatusBadge = () => {
    if (uploadResult) {
      return (
        <Badge variant={uploadResult.success ? "default" : "destructive"}>
          {uploadResult.success ? 'Uploaded' : 'Failed'}
        </Badge>
      );
    }
    
    if (uploadProgress) {
      return (
        <Badge variant="secondary">
          {uploadProgress.stage}
        </Badge>
      );
    }
    
    if (!validation.isValid) {
      return <Badge variant="destructive">Invalid</Badge>;
    }
    
    return <Badge variant="outline">Ready</Badge>;
  };

  return (
    <div className="flex items-center space-x-3 p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
      {/* File Icon/Preview */}
      <div className="flex-shrink-0">
        {preview ? (
          <div className="w-12 h-12 rounded overflow-hidden">
            <img src={preview} alt="" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-12 h-12 flex items-center justify-center rounded bg-gray-200 dark:bg-gray-700">
            {isPDFFile(file) ? (
              <FileText className="h-6 w-6 text-red-600" />
            ) : (
              <Image className="h-6 w-6 text-gray-600" />
            )}
          </div>
        )}
      </div>

      {/* File Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {file.name}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {formatFileSize(file.size)} • {file.type}
              </p>
            </div>
          </div>
          {getStatusBadge()}
        </div>

        {/* Error Message */}
        {!validation.isValid && validation.message && (
          <p className="text-xs text-red-600 mt-1">{validation.message}</p>
        )}

        {/* Upload Progress */}
        {uploadProgress && uploadProgress.stage !== 'complete' && !uploadResult && (
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span>{uploadProgress.message}</span>
              <span>{uploadProgress.progress}%</span>
            </div>
            <Progress value={uploadProgress.progress} className="h-1" />
          </div>
        )}

        {/* Upload Error */}
        {uploadResult && !uploadResult.success && (
          <p className="text-xs text-red-600 mt-1">{uploadResult.error}</p>
        )}
      </div>

      {/* Remove Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onRemove}
        disabled={disabled}
        className="flex-shrink-0 h-8 w-8 p-0"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}