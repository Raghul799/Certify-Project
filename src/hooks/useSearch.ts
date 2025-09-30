import { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  CertificateSearchService, 
  CertificateSearchFilters, 
  CertificateSearchSort, 
  CertificateSearchOptions,
  CertificateSearchResult,
  CertificateSearchResponse,
  CertificateSearchFacets,
  SavedSearch
} from '../lib/searchService';

// Hook state interfaces
interface CertificateSearchState {
  isSearching: boolean;
  results: CertificateSearchResult[];
  totalCount: number;
  filteredCount: number;
  facets: CertificateSearchFacets | null;
  searchTime: number;
  suggestions: string[];
  error: string | null;
  hasMore: boolean;
}

interface SavedSearchState {
  isLoading: boolean;
  savedSearches: SavedSearch[];
  error: string | null;
}

interface SearchHistoryState {
  recentSearches: string[];
  popularFilters: CertificateSearchFilters[];
  searchAnalytics: {
    totalSearches: number;
    avgResultsPerSearch: number;
    topSearchTerms: Array<{ term: string; count: number }>;
  };
}

// Main certificate search hook
export const useCertificateSearch = () => {
  const [state, setState] = useState<CertificateSearchState>({
    isSearching: false,
    results: [],
    totalCount: 0,
    filteredCount: 0,
    facets: null,
    searchTime: 0,
    suggestions: [],
    error: null,
    hasMore: false
  });

  const [currentFilters, setCurrentFilters] = useState<CertificateSearchFilters>({});
  const [currentSort, setCurrentSort] = useState<CertificateSearchSort[]>([]);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [limit] = useState(20);

  const search = useCallback(async (
    filters: CertificateSearchFilters = {},
    sort: CertificateSearchSort[] = [],
    options: { append?: boolean; reset?: boolean } = {}
  ) => {
    const { append = false, reset = false } = options;

    setState(prev => ({
      ...prev,
      isSearching: true,
      error: null,
      ...(reset ? {
        results: [],
        totalCount: 0,
        filteredCount: 0,
        facets: null,
        suggestions: []
      } : {})
    }));

    try {
      const offset = append ? currentOffset : 0;
      const searchOptions: CertificateSearchOptions = {
        filters,
        sort,
        limit,
        offset,
        include_count: true,
        facets: !append, // Only get facets on initial search
        highlight: !!filters.query
      };

      const response = await CertificateSearchService.searchCertificates(searchOptions);

      setState(prev => ({
        ...prev,
        isSearching: false,
        results: append ? [...prev.results, ...response.results] : response.results,
        totalCount: response.total_count,
        filteredCount: response.filtered_count,
        facets: response.facets || prev.facets,
        searchTime: response.search_time_ms,
        suggestions: response.suggestions || [],
        hasMore: response.results.length === limit,
        error: null
      }));

      if (!append) {
        setCurrentFilters(filters);
        setCurrentSort(sort);
        setCurrentOffset(offset + response.results.length);
      } else {
        setCurrentOffset(prev => prev + response.results.length);
      }

      return response;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Search failed';
      
      setState(prev => ({
        ...prev,
        isSearching: false,
        error: errorMessage
      }));

      throw error;
    }
  }, [currentOffset, limit]);

  const loadMore = useCallback(async () => {
    if (!state.hasMore || state.isSearching) return;
    
    return search(currentFilters, currentSort, { append: true });
  }, [state.hasMore, state.isSearching, currentFilters, currentSort, search]);

  const quickSearch = useCallback(async (query: string) => {
    return search({ query }, [], { reset: true });
  }, [search]);

  const filterByFacet = useCallback(async (facetType: string, facetValue: string) => {
    const newFilters = { ...currentFilters };
    
    switch (facetType) {
      case 'institution':
        newFilters.institution_id = facetValue;
        break;
      case 'certificate_type':
        newFilters.certificate_type = facetValue as any;
        break;
      case 'country':
        newFilters.institution_country = facetValue;
        break;
      case 'verification_status':
        newFilters.verification_status = facetValue as any;
        break;
      case 'degree_type':
        newFilters.degree_type = facetValue;
        break;
    }

    return search(newFilters, currentSort, { reset: true });
  }, [currentFilters, currentSort, search]);

  const clearFilters = useCallback(() => {
    return search({}, [], { reset: true });
  }, [search]);

  const reset = useCallback(() => {
    setState({
      isSearching: false,
      results: [],
      totalCount: 0,
      filteredCount: 0,
      facets: null,
      searchTime: 0,
      suggestions: [],
      error: null,
      hasMore: false
    });
    setCurrentFilters({});
    setCurrentSort([]);
    setCurrentOffset(0);
  }, []);

  return {
    ...state,
    currentFilters,
    currentSort,
    search,
    loadMore,
    quickSearch,
    filterByFacet,
    clearFilters,
    reset
  };
};

// Advanced search filters hook
export const useAdvancedFilters = (onFiltersChange?: (filters: CertificateSearchFilters) => void) => {
  const [filters, setFilters] = useState<CertificateSearchFilters>({});
  const [isValid, setIsValid] = useState(true);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const updateFilter = useCallback((key: keyof CertificateSearchFilters, value: any) => {
    setFilters(prev => {
      const newFilters = { ...prev, [key]: value };
      
      // Remove undefined/empty values
      Object.keys(newFilters).forEach(k => {
        if (newFilters[k as keyof CertificateSearchFilters] === undefined || 
            newFilters[k as keyof CertificateSearchFilters] === '' ||
            (Array.isArray(newFilters[k as keyof CertificateSearchFilters]) && 
             (newFilters[k as keyof CertificateSearchFilters] as any[]).length === 0)) {
          delete newFilters[k as keyof CertificateSearchFilters];
        }
      });

      if (onFiltersChange) {
        onFiltersChange(newFilters);
      }

      return newFilters;
    });
  }, [onFiltersChange]);

  const removeFilter = useCallback((key: keyof CertificateSearchFilters) => {
    updateFilter(key, undefined);
  }, [updateFilter]);

  const clearAllFilters = useCallback(() => {
    setFilters({});
    if (onFiltersChange) {
      onFiltersChange({});
    }
  }, [onFiltersChange]);

  const validateFilters = useCallback(() => {
    const errors: Record<string, string> = {};

    // Date validation
    if (filters.issue_date_from && filters.issue_date_to) {
      if (new Date(filters.issue_date_from) > new Date(filters.issue_date_to)) {
        errors.issue_date_to = 'End date must be after start date';
      }
    }

    if (filters.graduation_date_from && filters.graduation_date_to) {
      if (new Date(filters.graduation_date_from) > new Date(filters.graduation_date_to)) {
        errors.graduation_date_to = 'End date must be after start date';
      }
    }

    // GPA validation
    if (filters.min_gpa !== undefined && filters.max_gpa !== undefined) {
      if (filters.min_gpa > filters.max_gpa) {
        errors.max_gpa = 'Maximum GPA must be greater than minimum';
      }
    }

    if (filters.min_gpa !== undefined && (filters.min_gpa < 0 || filters.min_gpa > 4)) {
      errors.min_gpa = 'GPA must be between 0.0 and 4.0';
    }

    if (filters.max_gpa !== undefined && (filters.max_gpa < 0 || filters.max_gpa > 4)) {
      errors.max_gpa = 'GPA must be between 0.0 and 4.0';
    }

    setValidationErrors(errors);
    setIsValid(Object.keys(errors).length === 0);

    return Object.keys(errors).length === 0;
  }, [filters]);

  useEffect(() => {
    validateFilters();
  }, [validateFilters]);

  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter(value => 
      value !== undefined && 
      value !== '' && 
      !(Array.isArray(value) && value.length === 0)
    ).length;
  }, [filters]);

  return {
    filters,
    updateFilter,
    removeFilter,
    clearAllFilters,
    isValid,
    validationErrors,
    activeFilterCount,
    validateFilters
  };
};

// Saved searches hook
export const useSavedSearches = (userId: string) => {
  const [state, setState] = useState<SavedSearchState>({
    isLoading: false,
    savedSearches: [],
    error: null
  });

  const loadSavedSearches = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const searches = await CertificateSearchService.getSavedSearches(userId);
      setState(prev => ({
        ...prev,
        isLoading: false,
        savedSearches: searches,
        error: null
      }));

      return searches;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load saved searches';
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));

      throw error;
    }
  }, [userId]);

  const saveSearch = useCallback(async (
    name: string,
    filters: CertificateSearchFilters,
    sort?: CertificateSearchSort[],
    options: { description?: string; isPublic?: boolean } = {}
  ) => {
    try {
      const savedSearch = await CertificateSearchService.saveSearch({
        name,
        description: options.description,
        filters,
        sort,
        user_id: userId,
        is_public: options.isPublic || false
      });

      setState(prev => ({
        ...prev,
        savedSearches: [savedSearch, ...prev.savedSearches]
      }));

      return savedSearch;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save search';
      throw new Error(errorMessage);
    }
  }, [userId]);

  const deleteSearch = useCallback(async (searchId: string) => {
    try {
      const success = await CertificateSearchService.deleteSavedSearch(searchId, userId);
      
      if (success) {
        setState(prev => ({
          ...prev,
          savedSearches: prev.savedSearches.filter(s => s.id !== searchId)
        }));
      }

      return success;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete search';
      throw new Error(errorMessage);
    }
  }, [userId]);

  const executeSearch = useCallback(async (searchId: string) => {
    try {
      const result = await CertificateSearchService.executeSearch(searchId);
      
      // Update execution count in local state
      setState(prev => ({
        ...prev,
        savedSearches: prev.savedSearches.map(s => 
          s.id === searchId 
            ? { ...s, execution_count: s.execution_count + 1, last_executed: new Date().toISOString() }
            : s
        )
      }));

      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to execute search';
      throw new Error(errorMessage);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      loadSavedSearches();
    }
  }, [userId, loadSavedSearches]);

  return {
    ...state,
    loadSavedSearches,
    saveSearch,
    deleteSearch,
    executeSearch
  };
};

// Search history and analytics hook
export const useSearchHistory = () => {
  const [state, setState] = useState<SearchHistoryState>({
    recentSearches: [],
    popularFilters: [],
    searchAnalytics: {
      totalSearches: 0,
      avgResultsPerSearch: 0,
      topSearchTerms: []
    }
  });

  const addToHistory = useCallback((searchTerm: string) => {
    setState(prev => ({
      ...prev,
      recentSearches: [
        searchTerm,
        ...prev.recentSearches.filter(term => term !== searchTerm)
      ].slice(0, 10) // Keep only last 10 searches
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState(prev => ({
      ...prev,
      recentSearches: []
    }));
  }, []);

  const updateAnalytics = useCallback((resultCount: number, searchTerm?: string) => {
    setState(prev => {
      const newTotalSearches = prev.searchAnalytics.totalSearches + 1;
      const newAvgResults = ((prev.searchAnalytics.avgResultsPerSearch * prev.searchAnalytics.totalSearches) + resultCount) / newTotalSearches;
      
      let newTopTerms = [...prev.searchAnalytics.topSearchTerms];
      if (searchTerm) {
        const existingTerm = newTopTerms.find(t => t.term === searchTerm);
        if (existingTerm) {
          existingTerm.count++;
        } else {
          newTopTerms.push({ term: searchTerm, count: 1 });
        }
        newTopTerms = newTopTerms.sort((a, b) => b.count - a.count).slice(0, 10);
      }

      return {
        ...prev,
        searchAnalytics: {
          totalSearches: newTotalSearches,
          avgResultsPerSearch: Math.round(newAvgResults * 10) / 10,
          topSearchTerms: newTopTerms
        }
      };
    });
  }, []);

  return {
    ...state,
    addToHistory,
    clearHistory,
    updateAnalytics
  };
};

// Search suggestions hook
export const useSearchSuggestions = () => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getSuggestions = useCallback(async (query: string): Promise<string[]> => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return [];
    }

    setIsLoading(true);

    try {
      // Mock suggestions based on common search patterns
      const mockSuggestions = [
        `${query} degree`,
        `${query} certificate`,
        `${query} university`,
        `${query} bachelor`,
        `${query} master`,
        `computer science ${query}`,
        `business ${query}`,
        `engineering ${query}`
      ].filter(s => s !== query && s.length > query.length);

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 200));

      const filteredSuggestions = mockSuggestions.slice(0, 5);
      setSuggestions(filteredSuggestions);
      setIsLoading(false);

      return filteredSuggestions;

    } catch (error) {
      console.error('Failed to get suggestions:', error);
      setIsLoading(false);
      return [];
    }
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    suggestions,
    isLoading,
    getSuggestions,
    clearSuggestions
  };
};

// Search performance hook
export const useSearchPerformance = () => {
  const [metrics, setMetrics] = useState({
    averageSearchTime: 0,
    totalSearches: 0,
    cacheHitRate: 0,
    errorRate: 0
  });

  const recordSearchPerformance = useCallback((searchTime: number, fromCache = false, hasError = false) => {
    setMetrics(prev => {
      const newTotalSearches = prev.totalSearches + 1;
      const newAverageTime = ((prev.averageSearchTime * prev.totalSearches) + searchTime) / newTotalSearches;
      const newCacheHits = fromCache ? 1 : 0;
      const newCacheHitRate = ((prev.cacheHitRate * prev.totalSearches) + newCacheHits) / newTotalSearches;
      const newErrors = hasError ? 1 : 0;
      const newErrorRate = ((prev.errorRate * prev.totalSearches) + newErrors) / newTotalSearches;

      return {
        averageSearchTime: Math.round(newAverageTime * 100) / 100,
        totalSearches: newTotalSearches,
        cacheHitRate: Math.round(newCacheHitRate * 100) / 100,
        errorRate: Math.round(newErrorRate * 100) / 100
      };
    });
  }, []);

  const resetMetrics = useCallback(() => {
    setMetrics({
      averageSearchTime: 0,
      totalSearches: 0,
      cacheHitRate: 0,
      errorRate: 0
    });
  }, []);

  return {
    metrics,
    recordSearchPerformance,
    resetMetrics
  };
};