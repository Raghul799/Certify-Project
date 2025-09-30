// Enhanced file upload hook with comprehensive handling
// Provides complete file upload functionality with validation, progress tracking, and error handling

import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  FileUploadService, 
  FileValidator,
  type UploadResult,
  type UploadProgress,
  type FileValidationResult
} from '@/lib/fileUpload';
import type { Certificate, CertificateInsert } from '@/types/certificate';
import { useCertificateUpload } from './useCertificates';

export interface FileUploadState {
  isUploading: boolean;
  progress: UploadProgress | null;
  error: string | null;
  result: UploadResult | null;
}

export interface FileValidationState {
  isValidating: boolean;
  validation: FileValidationResult | null;
}

export interface UseFileUploadReturn {
  uploadState: FileUploadState;
  validationState: FileValidationState;
  uploadFile: (file: File, certificateData?: Partial<CertificateInsert>) => Promise<UploadResult>;
  validateFile: (file: File) => Promise<FileValidationResult>;
  clearError: () => void;
  clearResult: () => void;
  reset: () => void;
}

export function useFileUpload(): UseFileUploadReturn {
  const { user } = useAuth();
  const { uploadCertificate } = useCertificateUpload();

  // Upload state
  const [uploadState, setUploadState] = useState<FileUploadState>({
    isUploading: false,
    progress: null,
    error: null,
    result: null
  });

  // Validation state
  const [validationState, setValidationState] = useState<FileValidationState>({
    isValidating: false,
    validation: null
  });

  // Validate file
  const validateFile = useCallback(async (file: File): Promise<FileValidationResult> => {
    setValidationState(prev => ({ ...prev, isValidating: true }));
    
    try {
      const validation = await FileValidator.validateFile(file);
      
      setValidationState({
        isValidating: false,
        validation
      });
      
      return validation;
    } catch (error) {
      const validation: FileValidationResult = {
        isValid: false,
        message: error instanceof Error ? error.message : 'Validation failed'
      };
      
      setValidationState({
        isValidating: false,
        validation
      });
      
      return validation;
    }
  }, []);

  // Upload file with comprehensive handling
  const uploadFile = useCallback(async (
    file: File, 
    certificateData?: Partial<CertificateInsert>
  ): Promise<UploadResult> => {
    if (!user) {
      const errorResult: UploadResult = {
        success: false,
        error: 'User not authenticated'
      };
      setUploadState(prev => ({ ...prev, error: errorResult.error! }));
      return errorResult;
    }

    // Reset states
    setUploadState({
      isUploading: true,
      progress: { stage: 'validating', progress: 0, message: 'Starting upload...' },
      error: null,
      result: null
    });

    try {
      // Step 1: Validate file
      const validation = await validateFile(file);
      if (!validation.isValid) {
        const errorResult: UploadResult = {
          success: false,
          error: validation.message || 'File validation failed'
        };
        setUploadState(prev => ({
          ...prev,
          isUploading: false,
          error: errorResult.error!,
          progress: null
        }));
        return errorResult;
      }

      // Step 2: Create certificate record
      setUploadState(prev => ({
        ...prev,
        progress: { stage: 'uploading', progress: 20, message: 'Creating certificate record...' }
      }));

      const certificateId = `cert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Step 3: Upload file to storage
      const progressHandler = (progress: UploadProgress) => {
        // Map upload service progress to overall progress
        let overallProgress = 20; // Already completed validation and record creation
        
        switch (progress.stage) {
          case 'validating':
            overallProgress = 20 + (progress.progress * 0.1); // 20-30%
            break;
          case 'preprocessing':
            overallProgress = 30 + (progress.progress * 0.2); // 30-50%
            break;
          case 'uploading':
            overallProgress = 50 + (progress.progress * 0.4); // 50-90%
            break;
          case 'complete':
            overallProgress = 90;
            break;
          case 'error':
            overallProgress = 0;
            break;
        }

        setUploadState(prev => ({
          ...prev,
          progress: {
            ...progress,
            progress: overallProgress
          }
        }));
      };

      const uploadResult = await FileUploadService.uploadFile(
        file,
        user.id,
        certificateId,
        progressHandler
      );

      if (!uploadResult.success) {
        setUploadState(prev => ({
          ...prev,
          isUploading: false,
          error: uploadResult.error || 'Upload failed',
          progress: null
        }));
        return uploadResult;
      }

      // Step 4: Create database record
      setUploadState(prev => ({
        ...prev,
        progress: { stage: 'complete', progress: 95, message: 'Finalizing certificate record...' }
      }));

      const certificateRecord: CertificateInsert = {
        id: certificateId,
        user_id: user.id,
        institution_id: null,
        original_filename: file.name,
        file_url: uploadResult.fileUrl!,
        file_type: file.type,
        file_size: file.size,
        file_hash: uploadResult.fileHash || null,
        certificate_title: null,
        student_name: null,
        institution_name: null,
        course_name: null,
        degree_type: null,
        graduation_date: null,
        issue_date: null,
        certificate_number: null,
        gpa: null,
        honors: null,
        status: 'uploaded',
        processing_started_at: null,
        processing_completed_at: null,
        upload_ip_address: null,
        user_agent: navigator.userAgent,
        ...certificateData
      };

      // For now, we'll use the mock service - in real implementation this would save to Supabase
      // const dbResult = await uploadCertificate(certificateRecord);
      
      // Mock success for now since we don't have real database integration yet
      const dbResult = { success: true, data: certificateRecord, error: null };
      
      if (!dbResult.success) {
        // Clean up uploaded file if database save fails
        await FileUploadService.deleteFile(uploadResult.filePath!);
        
        const errorResult: UploadResult = {
          success: false,
          error: 'Failed to save certificate record'
        };
        
        setUploadState(prev => ({
          ...prev,
          isUploading: false,
          error: errorResult.error!,
          progress: null
        }));
        
        return errorResult;
      }

      // Success!
      setUploadState({
        isUploading: false,
        progress: { stage: 'complete', progress: 100, message: 'Upload completed successfully!' },
        error: null,
        result: uploadResult
      });

      return uploadResult;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      const errorResult: UploadResult = {
        success: false,
        error: errorMessage
      };
      
      setUploadState({
        isUploading: false,
        progress: null,
        error: errorMessage,
        result: null
      });
      
      return errorResult;
    }
  }, [user, validateFile, uploadCertificate]);

  // Clear error
  const clearError = useCallback(() => {
    setUploadState(prev => ({ ...prev, error: null }));
  }, []);

  // Clear result
  const clearResult = useCallback(() => {
    setUploadState(prev => ({ ...prev, result: null }));
  }, []);

  // Reset all states
  const reset = useCallback(() => {
    setUploadState({
      isUploading: false,
      progress: null,
      error: null,
      result: null
    });
    setValidationState({
      isValidating: false,
      validation: null
    });
  }, []);

  return {
    uploadState,
    validationState,
    uploadFile,
    validateFile,
    clearError,
    clearResult,
    reset
  };
}

// Bulk file upload hook for handling multiple files
export interface BulkUploadState {
  isUploading: boolean;
  totalFiles: number;
  completedFiles: number;
  currentFile: string | null;
  progress: number; // 0-100
  errors: Array<{ filename: string; error: string }>;
  results: UploadResult[];
}

export interface UseBulkFileUploadReturn {
  bulkUploadState: BulkUploadState;
  uploadFiles: (files: File[], certificateData?: Partial<CertificateInsert>) => Promise<UploadResult[]>;
  reset: () => void;
}

export function useBulkFileUpload(): UseBulkFileUploadReturn {
  const { uploadFile } = useFileUpload();
  
  const [bulkUploadState, setBulkUploadState] = useState<BulkUploadState>({
    isUploading: false,
    totalFiles: 0,
    completedFiles: 0,
    currentFile: null,
    progress: 0,
    errors: [],
    results: []
  });

  const uploadFiles = useCallback(async (
    files: File[],
    certificateData?: Partial<CertificateInsert>
  ): Promise<UploadResult[]> => {
    if (files.length === 0) return [];

    setBulkUploadState({
      isUploading: true,
      totalFiles: files.length,
      completedFiles: 0,
      currentFile: null,
      progress: 0,
      errors: [],
      results: []
    });

    const results: UploadResult[] = [];
    const errors: Array<{ filename: string; error: string }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      setBulkUploadState(prev => ({
        ...prev,
        currentFile: file.name,
        progress: (i / files.length) * 100
      }));

      try {
        const result = await uploadFile(file, certificateData);
        results.push(result);

        if (!result.success) {
          errors.push({ filename: file.name, error: result.error || 'Upload failed' });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Upload failed';
        errors.push({ filename: file.name, error: errorMessage });
        results.push({ success: false, error: errorMessage });
      }

      setBulkUploadState(prev => ({
        ...prev,
        completedFiles: i + 1,
        progress: ((i + 1) / files.length) * 100
      }));
    }

    setBulkUploadState(prev => ({
      ...prev,
      isUploading: false,
      currentFile: null,
      errors,
      results
    }));

    return results;
  }, [uploadFile]);

  const reset = useCallback(() => {
    setBulkUploadState({
      isUploading: false,
      totalFiles: 0,
      completedFiles: 0,
      currentFile: null,
      progress: 0,
      errors: [],
      results: []
    });
  }, []);

  return {
    bulkUploadState,
    uploadFiles,
    reset
  };
}