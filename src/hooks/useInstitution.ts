import { useState, useCallback } from 'react';
import { 
  InstitutionVerificationService,
  InstitutionRegistrationData,
  InstitutionProfile,
  DomainVerificationChallenge,
  InstitutionStats
} from '../lib/institutionService';

export interface InstitutionRegistrationState {
  isRegistering: boolean;
  institution: InstitutionProfile | null;
  error: string | null;
  success: boolean;
}

export interface DomainVerificationState {
  isInitiating: boolean;
  isVerifying: boolean;
  challenge: DomainVerificationChallenge | null;
  verified: boolean;
  error: string | null;
}

export interface InstitutionSearchState {
  isSearching: boolean;
  institutions: InstitutionProfile[];
  total: number;
  error: string | null;
  hasMore: boolean;
}

export interface InstitutionStatsState {
  isLoading: boolean;
  stats: InstitutionStats | null;
  error: string | null;
}

export const useInstitutionRegistration = () => {
  const [state, setState] = useState<InstitutionRegistrationState>({
    isRegistering: false,
    institution: null,
    error: null,
    success: false
  });

  const registerInstitution = useCallback(async (
    data: InstitutionRegistrationData,
    user_id: string
  ) => {
    setState(prev => ({
      ...prev,
      isRegistering: true,
      error: null,
      success: false
    }));

    try {
      const institution = await InstitutionVerificationService.registerInstitution(data, user_id);
      
      setState(prev => ({
        ...prev,
        isRegistering: false,
        institution,
        success: true,
        error: null
      }));

      return institution;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      
      setState(prev => ({
        ...prev,
        isRegistering: false,
        error: errorMessage,
        success: false
      }));

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isRegistering: false,
      institution: null,
      error: null,
      success: false
    });
  }, []);

  return {
    ...state,
    registerInstitution,
    reset
  };
};

export const useDomainVerification = () => {
  const [state, setState] = useState<DomainVerificationState>({
    isInitiating: false,
    isVerifying: false,
    challenge: null,
    verified: false,
    error: null
  });

  const initiateDomainVerification = useCallback(async (
    institution_id: string,
    domain: string,
    method: 'dns' | 'file' | 'meta' = 'file'
  ) => {
    setState(prev => ({
      ...prev,
      isInitiating: true,
      error: null
    }));

    try {
      const challenge = await InstitutionVerificationService.initiateDomainVerification(
        institution_id,
        domain,
        method
      );

      setState(prev => ({
        ...prev,
        isInitiating: false,
        challenge,
        error: null
      }));

      return challenge;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to initiate verification';
      
      setState(prev => ({
        ...prev,
        isInitiating: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const verifyDomain = useCallback(async (
    institution_id: string,
    domain: string
  ) => {
    setState(prev => ({
      ...prev,
      isVerifying: true,
      error: null
    }));

    try {
      const result = await InstitutionVerificationService.verifyDomain(institution_id, domain);

      setState(prev => ({
        ...prev,
        isVerifying: false,
        verified: result.verified,
        error: result.error || null,
        challenge: result.verified ? null : prev.challenge // Clear challenge if verified
      }));

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Verification failed';
      
      setState(prev => ({
        ...prev,
        isVerifying: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isInitiating: false,
      isVerifying: false,
      challenge: null,
      verified: false,
      error: null
    });
  }, []);

  return {
    ...state,
    initiateDomainVerification,
    verifyDomain,
    reset
  };
};

export const useInstitutionSearch = () => {
  const [state, setState] = useState<InstitutionSearchState>({
    isSearching: false,
    institutions: [],
    total: 0,
    error: null,
    hasMore: false
  });

  const searchInstitutions = useCallback(async (
    query?: string,
    country?: string,
    verified_only = false,
    limit = 20,
    offset = 0,
    append = false
  ) => {
    setState(prev => ({
      ...prev,
      isSearching: true,
      error: null,
      ...(append ? {} : { institutions: [], total: 0 })
    }));

    try {
      const institutions = await InstitutionVerificationService.searchInstitutions(
        query,
        country,
        verified_only,
        limit,
        offset
      );

      setState(prev => ({
        ...prev,
        isSearching: false,
        institutions: append ? [...prev.institutions, ...institutions] : institutions,
        total: append ? prev.total + institutions.length : institutions.length,
        hasMore: institutions.length === limit,
        error: null
      }));

      return institutions;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Search failed';
      
      setState(prev => ({
        ...prev,
        isSearching: false,
        error: errorMessage
      }));

      throw error;
    }
  }, []);

  const loadMore = useCallback(async (
    query?: string,
    country?: string,
    verified_only = false,
    limit = 20
  ) => {
    if (!state.hasMore || state.isSearching) return;
    
    return searchInstitutions(query, country, verified_only, limit, state.total, true);
  }, [state.hasMore, state.isSearching, state.total, searchInstitutions]);

  const reset = useCallback(() => {
    setState({
      isSearching: false,
      institutions: [],
      total: 0,
      error: null,
      hasMore: false
    });
  }, []);

  return {
    ...state,
    searchInstitutions,
    loadMore,
    reset
  };
};

export const useInstitutionStats = () => {
  const [state, setState] = useState<InstitutionStatsState>({
    isLoading: false,
    stats: null,
    error: null
  });

  const loadStats = useCallback(async (institution_id: string) => {
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    try {
      const stats = await InstitutionVerificationService.getInstitutionStats(institution_id);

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

export const useInstitutionManagement = () => {
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionProfile | null>(null);
  
  const selectInstitution = useCallback((institution: InstitutionProfile) => {
    setSelectedInstitution(institution);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedInstitution(null);
  }, []);

  const getInstitutionById = useCallback(async (id: string) => {
    try {
      const institution = await InstitutionVerificationService.getInstitutionById(id);
      if (institution) {
        setSelectedInstitution(institution);
      }
      return institution;
    } catch (error) {
      console.error('Failed to fetch institution:', error);
      return null;
    }
  }, []);

  const updateInstitutionStatus = useCallback(async (
    institution_id: string,
    status: 'pending' | 'approved' | 'rejected' | 'suspended',
    admin_notes?: string
  ) => {
    try {
      await InstitutionVerificationService.updateInstitutionStatus(institution_id, status, admin_notes);
      
      // Update selected institution if it's the one being updated
      if (selectedInstitution && selectedInstitution.id === institution_id) {
        setSelectedInstitution(prev => prev ? {
          ...prev,
          verification_status: status,
          is_verified: status === 'approved',
          updated_at: new Date().toISOString()
        } : null);
      }
      
      return true;
    } catch (error) {
      console.error('Failed to update institution status:', error);
      throw error;
    }
  }, [selectedInstitution]);

  const getAllInstitutions = useCallback(async () => {
    try {
      return await InstitutionVerificationService.getAllInstitutions();
    } catch (error) {
      console.error('Failed to fetch all institutions:', error);
      return [];
    }
  }, []);

  const getVerificationRequests = useCallback(async () => {
    try {
      return await InstitutionVerificationService.getVerificationRequests();
    } catch (error) {
      console.error('Failed to fetch verification requests:', error);
      return [];
    }
  }, []);

  return {
    selectedInstitution,
    selectInstitution,
    clearSelection,
    getInstitutionById,
    updateInstitutionStatus,
    getAllInstitutions,
    getVerificationRequests
  };
};