// React hook for OCR processing
// Provides comprehensive OCR functionality with progress tracking and state management

import { useState, useCallback, useRef } from 'react';
import { 
  OCRService, 
  type OCRProgress, 
  type ComprehensiveOCRResult, 
  type OCROptions 
} from '@/lib/ocrService';
import type { ExtractedCertificateData } from '@/types/certificate';

export interface OCRState {
  isProcessing: boolean;
  progress: OCRProgress | null;
  result: ComprehensiveOCRResult | null;
  extractedData: ExtractedCertificateData | null;
  error: string | null;
}

export interface UseOCRReturn {
  ocrState: OCRState;
  processImage: (file: File, options?: OCROptions) => Promise<ComprehensiveOCRResult | null>;
  extractCertificateData: (file: File, options?: OCROptions) => Promise<ExtractedCertificateData | null>;
  clearResults: () => void;
  clearError: () => void;
  reset: () => void;
}

export function useOCR(): UseOCRReturn {
  const [ocrState, setOCRState] = useState<OCRState>({
    isProcessing: false,
    progress: null,
    result: null,
    extractedData: null,
    error: null
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  // Process image with OCR
  const processImage = useCallback(async (
    file: File, 
    options: OCROptions = {}
  ): Promise<ComprehensiveOCRResult | null> => {
    // Reset state
    setOCRState({
      isProcessing: true,
      progress: { stage: 'initializing', progress: 0, message: 'Starting OCR...' },
      result: null,
      extractedData: null,
      error: null
    });

    // Create abort controller for cancellation
    abortControllerRef.current = new AbortController();

    try {
      // Progress handler
      const onProgress = (progress: OCRProgress) => {
        setOCRState(prev => ({
          ...prev,
          progress
        }));
      };

      // Process the image
      const result = await OCRService.processImage(file, options, onProgress);

      setOCRState(prev => ({
        ...prev,
        isProcessing: false,
        result,
        progress: { stage: 'complete', progress: 100, message: 'OCR completed successfully!' }
      }));

      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'OCR processing failed';
      
      setOCRState(prev => ({
        ...prev,
        isProcessing: false,
        error: errorMessage,
        progress: null
      }));

      return null;
    }
  }, []);

  // Extract structured certificate data
  const extractCertificateData = useCallback(async (
    file: File,
    options: OCROptions = {}
  ): Promise<ExtractedCertificateData | null> => {
    // Reset state
    setOCRState({
      isProcessing: true,
      progress: { stage: 'initializing', progress: 0, message: 'Starting data extraction...' },
      result: null,
      extractedData: null,
      error: null
    });

    try {
      // Progress handler
      const onProgress = (progress: OCRProgress) => {
        setOCRState(prev => ({
          ...prev,
          progress
        }));
      };

      // Extract certificate data
      const extractedData = await OCRService.extractCertificateData(file, options, onProgress);

      // Also get the raw OCR result
      const ocrResult = await OCRService.processImage(file, options);

      setOCRState(prev => ({
        ...prev,
        isProcessing: false,
        result: ocrResult,
        extractedData,
        progress: { stage: 'complete', progress: 100, message: 'Data extraction completed!' }
      }));

      return extractedData;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Data extraction failed';
      
      setOCRState(prev => ({
        ...prev,
        isProcessing: false,
        error: errorMessage,
        progress: null
      }));

      return null;
    }
  }, []);

  // Clear results
  const clearResults = useCallback(() => {
    setOCRState(prev => ({
      ...prev,
      result: null,
      extractedData: null
    }));
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setOCRState(prev => ({
      ...prev,
      error: null
    }));
  }, []);

  // Reset all state
  const reset = useCallback(() => {
    // Cancel any ongoing processing
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setOCRState({
      isProcessing: false,
      progress: null,
      result: null,
      extractedData: null,
      error: null
    });
  }, []);

  return {
    ocrState,
    processImage,
    extractCertificateData,
    clearResults,
    clearError,
    reset
  };
}

// Hook for batch OCR processing
export interface BatchOCRState {
  isProcessing: boolean;
  totalFiles: number;
  completedFiles: number;
  currentFile: string | null;
  progress: number; // Overall progress 0-100
  results: ComprehensiveOCRResult[];
  errors: Array<{ filename: string; error: string }>;
}

export interface UseBatchOCRReturn {
  batchOCRState: BatchOCRState;
  processBatch: (files: File[], options?: OCROptions) => Promise<ComprehensiveOCRResult[]>;
  reset: () => void;
}

export function useBatchOCR(): UseBatchOCRReturn {
  const [batchOCRState, setBatchOCRState] = useState<BatchOCRState>({
    isProcessing: false,
    totalFiles: 0,
    completedFiles: 0,
    currentFile: null,
    progress: 0,
    results: [],
    errors: []
  });

  const processBatch = useCallback(async (
    files: File[],
    options: OCROptions = {}
  ): Promise<ComprehensiveOCRResult[]> => {
    if (files.length === 0) return [];

    setBatchOCRState({
      isProcessing: true,
      totalFiles: files.length,
      completedFiles: 0,
      currentFile: null,
      progress: 0,
      results: [],
      errors: []
    });

    const results: ComprehensiveOCRResult[] = [];
    const errors: Array<{ filename: string; error: string }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      setBatchOCRState(prev => ({
        ...prev,
        currentFile: file.name,
        progress: (i / files.length) * 100
      }));

      try {
        const result = await OCRService.processImage(file, options);
        results.push(result);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Processing failed';
        errors.push({ filename: file.name, error: errorMessage });
      }

      setBatchOCRState(prev => ({
        ...prev,
        completedFiles: i + 1,
        progress: ((i + 1) / files.length) * 100
      }));
    }

    setBatchOCRState(prev => ({
      ...prev,
      isProcessing: false,
      currentFile: null,
      results,
      errors
    }));

    return results;
  }, []);

  const reset = useCallback(() => {
    setBatchOCRState({
      isProcessing: false,
      totalFiles: 0,
      completedFiles: 0,
      currentFile: null,
      progress: 0,
      results: [],
      errors: []
    });
  }, []);

  return {
    batchOCRState,
    processBatch,
    reset
  };
}