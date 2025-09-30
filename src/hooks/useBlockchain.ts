import { useState, useCallback } from 'react';
import { 
  BlockchainService, 
  CertificateBlockchainRecord, 
  BlockchainTransaction, 
  VerificationProof 
} from '../lib/blockchainService';

// Hook state interfaces
interface BlockchainRecordState {
  isRecording: boolean;
  transaction: BlockchainTransaction | null;
  record: CertificateBlockchainRecord | null;
  error: string | null;
}

interface BlockchainVerificationState {
  isVerifying: boolean;
  proof: VerificationProof | null;
  isValid: boolean;
  error: string | null;
}

interface BlockchainStatsState {
  isLoading: boolean;
  stats: {
    total_records: number;
    confirmed_records: number;
    pending_records: number;
    failed_records: number;
    total_transactions: number;
    average_confirmation_time: number;
  } | null;
  error: string | null;
}

interface TransactionMonitoringState {
  isMonitoring: boolean;
  transactions: Map<string, BlockchainTransaction>;
  error: string | null;
}

interface ProofGenerationState {
  isGenerating: boolean;
  proof: string | null;
  isValidating: boolean;
  isValidProof: boolean | null;
  error: string | null;
}

// Hook for recording certificates on blockchain
export const useBlockchainRecord = () => {
  const [state, setState] = useState<BlockchainRecordState>({
    isRecording: false,
    transaction: null,
    record: null,
    error: null
  });

  const recordCertificate = useCallback(async (
    certificate_id: string,
    institution_id: string,
    certificate_data: any,
    metadata: any,
    issuer_address: string
  ) => {
    setState(prev => ({
      ...prev,
      isRecording: true,
      error: null
    }));

    try {
      const transaction = await BlockchainService.recordCertificate(
        certificate_id,
        institution_id,
        certificate_data,
        metadata,
        issuer_address
      );

      setState(prev => ({
        ...prev,
        isRecording: false,
        transaction,
        error: null
      }));

      // Monitor transaction status
      const checkStatus = async () => {
        const record = await BlockchainService.getCertificateRecord(certificate_id);
        if (record) {
          setState(prev => ({
            ...prev,
            record
          }));
          
          if (record.verification_status === 'confirmed' || record.verification_status === 'failed') {
            return; // Stop monitoring
          }
        }

        // Continue monitoring if still pending
        setTimeout(checkStatus, 2000);
      };

      setTimeout(checkStatus, 1000);

      return transaction;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to record certificate';
      
      setState(prev => ({
        ...prev,
        isRecording: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const getRecord = useCallback(async (certificate_id: string) => {
    try {
      const record = await BlockchainService.getCertificateRecord(certificate_id);
      setState(prev => ({
        ...prev,
        record,
        error: null
      }));
      return record;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch record';
      setState(prev => ({
        ...prev,
        error: errorMessage
      }));
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isRecording: false,
      transaction: null,
      record: null,
      error: null
    });
  }, []);

  return {
    ...state,
    recordCertificate,
    getRecord,
    reset
  };
};

// Hook for verifying certificates on blockchain
export const useBlockchainVerification = () => {
  const [state, setState] = useState<BlockchainVerificationState>({
    isVerifying: false,
    proof: null,
    isValid: false,
    error: null
  });

  const verifyCertificate = useCallback(async (certificate_id: string) => {
    setState(prev => ({
      ...prev,
      isVerifying: true,
      error: null
    }));

    try {
      const proof = await BlockchainService.verifyCertificate(certificate_id);
      
      setState(prev => ({
        ...prev,
        isVerifying: false,
        proof,
        isValid: proof !== null,
        error: null
      }));

      return proof;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Verification failed';
      
      setState(prev => ({
        ...prev,
        isVerifying: false,
        proof: null,
        isValid: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isVerifying: false,
      proof: null,
      isValid: false,
      error: null
    });
  }, []);

  return {
    ...state,
    verifyCertificate,
    reset
  };
};

// Hook for blockchain statistics
export const useBlockchainStats = () => {
  const [state, setState] = useState<BlockchainStatsState>({
    isLoading: false,
    stats: null,
    error: null
  });

  const loadStats = useCallback(async () => {
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    try {
      const stats = await BlockchainService.getBlockchainStats();
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        stats,
        error: null
      }));

      return stats;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load stats';
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      stats: null,
      error: null
    });
  }, []);

  return {
    ...state,
    loadStats,
    reset
  };
};

// Hook for monitoring multiple transactions
export const useTransactionMonitoring = () => {
  const [state, setState] = useState<TransactionMonitoringState>({
    isMonitoring: false,
    transactions: new Map(),
    error: null
  });

  const monitorTransaction = useCallback(async (transaction_hash: string) => {
    setState(prev => ({
      ...prev,
      isMonitoring: true,
      error: null
    }));

    try {
      const checkStatus = async () => {
        const transaction = await BlockchainService.getTransactionStatus(transaction_hash);
        
        if (transaction) {
          setState(prev => ({
            ...prev,
            transactions: new Map(prev.transactions.set(transaction_hash, transaction))
          }));

          // Continue monitoring if still pending
          if (transaction.status === 'pending') {
            setTimeout(checkStatus, 2000);
          } else {
            setState(prev => ({
              ...prev,
              isMonitoring: false
            }));
          }
        }
      };

      await checkStatus();

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Monitoring failed';
      
      setState(prev => ({
        ...prev,
        isMonitoring: false,
        error: errorMessage
      }));
    }
  }, []);

  const getTransaction = useCallback((transaction_hash: string) => {
    return state.transactions.get(transaction_hash) || null;
  }, [state.transactions]);

  const reset = useCallback(() => {
    setState({
      isMonitoring: false,
      transactions: new Map(),
      error: null
    });
  }, []);

  return {
    ...state,
    monitorTransaction,
    getTransaction,
    reset
  };
};

// Hook for proof generation and validation
export const useProofGeneration = () => {
  const [state, setState] = useState<ProofGenerationState>({
    isGenerating: false,
    proof: null,
    isValidating: false,
    isValidProof: null,
    error: null
  });

  const generateProof = useCallback(async (certificate_id: string) => {
    setState(prev => ({
      ...prev,
      isGenerating: true,
      error: null
    }));

    try {
      const proof = await BlockchainService.generateCertificateProof(certificate_id);
      
      setState(prev => ({
        ...prev,
        isGenerating: false,
        proof,
        error: null
      }));

      return proof;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Proof generation failed';
      
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const validateProof = useCallback(async (proof: string) => {
    setState(prev => ({
      ...prev,
      isValidating: true,
      error: null
    }));

    try {
      const isValid = await BlockchainService.validateCertificateProof(proof);
      
      setState(prev => ({
        ...prev,
        isValidating: false,
        isValidProof: isValid,
        error: null
      }));

      return isValid;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Proof validation failed';
      
      setState(prev => ({
        ...prev,
        isValidating: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isGenerating: false,
      proof: null,
      isValidating: false,
      isValidProof: null,
      error: null
    });
  }, []);

  return {
    ...state,
    generateProof,
    validateProof,
    reset
  };
};

// Hook for institution blockchain records
export const useInstitutionBlockchainRecords = () => {
  const [records, setRecords] = useState<CertificateBlockchainRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecords = useCallback(async (institution_id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const institutionRecords = await BlockchainService.getInstitutionRecords(institution_id);
      setRecords(institutionRecords);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load records';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setRecords([]);
    setError(null);
  }, []);

  return {
    records,
    isLoading,
    error,
    loadRecords,
    reset
  };
};