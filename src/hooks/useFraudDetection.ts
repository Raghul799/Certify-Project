import { useState, useCallback } from 'react';
import { FraudDetectionService, FraudAnalysisResult } from '../lib/fraudDetectionService';
import { ExtractedCertificateData } from '../types/certificate';

export interface FraudDetectionState {
  isAnalyzing: boolean;
  result: FraudAnalysisResult | null;
  error: string | null;
}

export interface BatchFraudDetectionState {
  isAnalyzing: boolean;
  results: Map<string, FraudAnalysisResult>;
  errors: Map<string, string>;
  progress: {
    completed: number;
    total: number;
    currentFile: string;
  };
}

export const useFraudDetection = () => {
  const [state, setState] = useState<FraudDetectionState>({
    isAnalyzing: false,
    result: null,
    error: null
  });

  const analyzeCertificate = useCallback(async (
    data: ExtractedCertificateData,
    rawText: string,
    imageData?: string
  ) => {
    setState(prev => ({
      ...prev,
      isAnalyzing: true,
      error: null
    }));

    try {
      const result = await FraudDetectionService.analyzeCertificate(data, rawText, imageData);
      
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        result,
        error: null
      }));

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to analyze certificate';
      
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isAnalyzing: false,
      result: null,
      error: null
    });
  }, []);

  return {
    ...state,
    analyzeCertificate,
    reset
  };
};

export const useBatchFraudDetection = () => {
  const [state, setState] = useState<BatchFraudDetectionState>({
    isAnalyzing: false,
    results: new Map(),
    errors: new Map(),
    progress: {
      completed: 0,
      total: 0,
      currentFile: ''
    }
  });

  const analyzeBatch = useCallback(async (
    certificates: Array<{
      id: string;
      data: ExtractedCertificateData;
      rawText: string;
      imageData?: string;
    }>
  ) => {
    setState(prev => ({
      ...prev,
      isAnalyzing: true,
      results: new Map(),
      errors: new Map(),
      progress: {
        completed: 0,
        total: certificates.length,
        currentFile: certificates[0]?.id || ''
      }
    }));

    const results = new Map<string, FraudAnalysisResult>();
    const errors = new Map<string, string>();

    for (let i = 0; i < certificates.length; i++) {
      const certificate = certificates[i];
      
      setState(prev => ({
        ...prev,
        progress: {
          ...prev.progress,
          currentFile: certificate.id,
          completed: i
        }
      }));

      try {
        const result = await FraudDetectionService.analyzeCertificate(
          certificate.data,
          certificate.rawText,
          certificate.imageData
        );
        
        results.set(certificate.id, result);
        
        setState(prev => ({
          ...prev,
          results: new Map(results)
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Analysis failed';
        errors.set(certificate.id, errorMessage);
        
        setState(prev => ({
          ...prev,
          errors: new Map(errors)
        }));
      }
    }

    setState(prev => ({
      ...prev,
      isAnalyzing: false,
      progress: {
        ...prev.progress,
        completed: certificates.length,
        currentFile: ''
      }
    }));

    return { results, errors };
  }, []);

  const reset = useCallback(() => {
    setState({
      isAnalyzing: false,
      results: new Map(),
      errors: new Map(),
      progress: {
        completed: 0,
        total: 0,
        currentFile: ''
      }
    });
  }, []);

  const getResultById = useCallback((id: string): FraudAnalysisResult | null => {
    return state.results.get(id) || null;
  }, [state.results]);

  const getErrorById = useCallback((id: string): string | null => {
    return state.errors.get(id) || null;
  }, [state.errors]);

  const getSuccessRate = useCallback((): number => {
    if (state.progress.total === 0) return 0;
    return (state.results.size / state.progress.total) * 100;
  }, [state.results.size, state.progress.total]);

  const getAverageRiskScore = useCallback((): number => {
    const results = Array.from(state.results.values());
    if (results.length === 0) return 0;
    
    const totalScore = results.reduce((sum, result) => sum + result.overallScore, 0);
    return totalScore / results.length;
  }, [state.results]);

  const getAnalyticsSummary = useCallback(() => {
    const results = Array.from(state.results.values());
    
    const riskDistribution = {
      'very-low': 0,
      'low': 0,
      'medium': 0,
      'high': 0,
      'very-high': 0
    };
    
    const indicatorTypes = new Map<string, number>();
    
    results.forEach(result => {
      riskDistribution[result.riskLevel]++;
      
      result.indicators.forEach(indicator => {
        const count = indicatorTypes.get(indicator.type) || 0;
        indicatorTypes.set(indicator.type, count + 1);
      });
    });
    
    const averageProcessingTime = results.length > 0 
      ? results.reduce((sum, result) => sum + result.processingTime, 0) / results.length
      : 0;

    return {
      totalAnalyzed: results.length,
      totalErrors: state.errors.size,
      successRate: getSuccessRate(),
      averageRiskScore: getAverageRiskScore(),
      averageProcessingTime,
      riskDistribution,
      commonIndicators: Array.from(indicatorTypes.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
    };
  }, [state.results, state.errors.size]);

  return {
    ...state,
    analyzeBatch,
    reset,
    getResultById,
    getErrorById,
    getSuccessRate,
    getAverageRiskScore,
    getAnalyticsSummary
  };
};