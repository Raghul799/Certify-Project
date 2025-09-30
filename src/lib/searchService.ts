// Advanced Certificate Search Service
// Provides comprehensive search, filtering, and sorting capabilities

export interface CertificateSearchFilters {
  // Basic search
  query?: string;
  certificate_id?: string;
  
  // Institution filters
  institution_id?: string;
  institution_name?: string;
  institution_type?: 'university' | 'college' | 'institute' | 'academy' | 'school' | 'other';
  institution_country?: string;
  
  // Certificate content filters
  student_name?: string;
  course_name?: string;
  degree_type?: string;
  subject_area?: string;
  certificate_type?: 'degree' | 'diploma' | 'certificate' | 'transcript' | 'license' | 'other';
  
  // Date filters
  issue_date_from?: string;
  issue_date_to?: string;
  graduation_date_from?: string;
  graduation_date_to?: string;
  
  // Status filters
  verification_status?: 'verified' | 'pending' | 'failed' | 'rejected';
  fraud_check_status?: 'passed' | 'flagged' | 'failed' | 'pending';
  blockchain_verified?: boolean;
  
  // Grade/Performance filters
  min_gpa?: number;
  max_gpa?: number;
  honors?: string[];
  grade_classification?: 'first_class' | 'upper_second' | 'lower_second' | 'third_class' | 'pass' | 'fail';
  
  // Technical filters
  file_type?: 'pdf' | 'image' | 'all';
  has_ocr_data?: boolean;
  language?: string;
  
  // Advanced filters
  tags?: string[];
  custom_fields?: Record<string, any>;
}

export interface CertificateSearchSort {
  field: 'created_at' | 'updated_at' | 'issue_date' | 'graduation_date' | 'student_name' | 'institution_name' | 'gpa' | 'relevance';
  direction: 'asc' | 'desc';
}

export interface CertificateSearchOptions {
  filters?: CertificateSearchFilters;
  sort?: CertificateSearchSort[];
  limit?: number;
  offset?: number;
  include_count?: boolean;
  facets?: boolean;
  highlight?: boolean;
}

export interface CertificateSearchResult {
  certificate_id: string;
  student_name: string;
  course_name: string;
  institution_name: string;
  institution_id: string;
  degree_type: string;
  certificate_type: string;
  issue_date: string;
  graduation_date?: string;
  verification_status: string;
  fraud_check_status: string;
  blockchain_verified: boolean;
  file_url?: string;
  file_type: string;
  gpa?: number;
  honors?: string;
  grade_classification?: string;
  country: string;
  language: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  // Search metadata
  relevance_score?: number;
  highlight_snippets?: string[];
  matched_fields?: string[];
}

export interface CertificateSearchResponse {
  results: CertificateSearchResult[];
  total_count: number;
  filtered_count: number;
  facets?: CertificateSearchFacets;
  search_time_ms: number;
  suggestions?: string[];
}

export interface CertificateSearchFacets {
  institutions: Array<{ name: string; count: number; id: string }>;
  certificate_types: Array<{ type: string; count: number }>;
  countries: Array<{ country: string; count: number }>;
  verification_status: Array<{ status: string; count: number }>;
  issue_years: Array<{ year: number; count: number }>;
  degree_types: Array<{ type: string; count: number }>;
  institution_types: Array<{ type: string; count: number }>;
  languages: Array<{ language: string; count: number }>;
}

export interface SavedSearch {
  id: string;
  name: string;
  description?: string;
  filters: CertificateSearchFilters;
  sort?: CertificateSearchSort[];
  user_id: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  last_executed?: string;
  execution_count: number;
}

export class CertificateSearchService {
  private static mockCertificates: CertificateSearchResult[] = [];
  private static savedSearches: Map<string, SavedSearch> = new Map();
  
  // Initialize mock data
  static {
    this.initializeMockData();
  }

  // Main search method
  static async searchCertificates(options: CertificateSearchOptions = {}): Promise<CertificateSearchResponse> {
    const startTime = Date.now();
    const { filters = {}, sort = [], limit = 50, offset = 0, include_count = true, facets = false, highlight = false } = options;

    let results = [...this.mockCertificates];

    // Apply filters
    results = this.applyFilters(results, filters);
    
    // Calculate total count before pagination
    const filtered_count = results.length;
    const total_count = include_count ? this.mockCertificates.length : filtered_count;

    // Apply sorting
    results = this.applySorting(results, sort, filters.query);

    // Apply highlighting if requested
    if (highlight && filters.query) {
      results = this.applyHighlighting(results, filters.query);
    }

    // Apply pagination
    const paginatedResults = results.slice(offset, offset + limit);

    // Generate facets if requested
    const searchFacets = facets ? this.generateFacets(this.mockCertificates, filters) : undefined;

    // Generate suggestions for typos/alternative searches
    const suggestions = filters.query ? this.generateSuggestions(filters.query, results.length) : undefined;

    const searchTime = Date.now() - startTime;

    return {
      results: paginatedResults,
      total_count,
      filtered_count,
      facets: searchFacets,
      search_time_ms: searchTime,
      suggestions
    };
  }

  // Apply all filters to the dataset
  private static applyFilters(results: CertificateSearchResult[], filters: CertificateSearchFilters): CertificateSearchResult[] {
    return results.filter(cert => {
      // Text search across multiple fields
      if (filters.query) {
        const query = filters.query.toLowerCase();
        const searchableText = [
          cert.student_name,
          cert.course_name,
          cert.institution_name,
          cert.degree_type,
          cert.certificate_type,
          cert.honors || '',
          cert.tags.join(' ')
        ].join(' ').toLowerCase();
        
        if (!searchableText.includes(query)) return false;
      }

      // Exact matches
      if (filters.certificate_id && cert.certificate_id !== filters.certificate_id) return false;
      if (filters.institution_id && cert.institution_id !== filters.institution_id) return false;
      if (filters.student_name && !cert.student_name.toLowerCase().includes(filters.student_name.toLowerCase())) return false;
      if (filters.course_name && !cert.course_name.toLowerCase().includes(filters.course_name.toLowerCase())) return false;
      if (filters.certificate_type && cert.certificate_type !== filters.certificate_type) return false;
      if (filters.verification_status && cert.verification_status !== filters.verification_status) return false;
      if (filters.fraud_check_status && cert.fraud_check_status !== filters.fraud_check_status) return false;
      if (filters.blockchain_verified !== undefined && cert.blockchain_verified !== filters.blockchain_verified) return false;
      if (filters.file_type && filters.file_type !== 'all' && cert.file_type !== filters.file_type) return false;
      if (filters.language && cert.language !== filters.language) return false;
      if (filters.institution_country && cert.country !== filters.institution_country) return false;

      // Institution filters
      if (filters.institution_name && !cert.institution_name.toLowerCase().includes(filters.institution_name.toLowerCase())) return false;

      // Date range filters
      if (filters.issue_date_from && new Date(cert.issue_date) < new Date(filters.issue_date_from)) return false;
      if (filters.issue_date_to && new Date(cert.issue_date) > new Date(filters.issue_date_to)) return false;
      if (filters.graduation_date_from && cert.graduation_date && new Date(cert.graduation_date) < new Date(filters.graduation_date_from)) return false;
      if (filters.graduation_date_to && cert.graduation_date && new Date(cert.graduation_date) > new Date(filters.graduation_date_to)) return false;

      // Numeric filters
      if (filters.min_gpa !== undefined && (cert.gpa === undefined || cert.gpa < filters.min_gpa)) return false;
      if (filters.max_gpa !== undefined && (cert.gpa === undefined || cert.gpa > filters.max_gpa)) return false;

      // Array filters
      if (filters.honors && filters.honors.length > 0 && (!cert.honors || !filters.honors.includes(cert.honors))) return false;
      if (filters.tags && filters.tags.length > 0 && !filters.tags.some(tag => cert.tags.includes(tag))) return false;

      return true;
    });
  }

  // Apply sorting to results
  private static applySorting(results: CertificateSearchResult[], sort: CertificateSearchSort[], query?: string): CertificateSearchResult[] {
    if (sort.length === 0) {
      // Default sorting: relevance if query exists, otherwise by creation date
      if (query) {
        return this.sortByRelevance(results, query);
      } else {
        return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
    }

    return results.sort((a, b) => {
      for (const sortOption of sort) {
        let comparison = 0;

        switch (sortOption.field) {
          case 'relevance':
            if (query) {
              comparison = (b.relevance_score || 0) - (a.relevance_score || 0);
            }
            break;
          case 'created_at':
            comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
            break;
          case 'updated_at':
            comparison = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
            break;
          case 'issue_date':
            comparison = new Date(a.issue_date).getTime() - new Date(b.issue_date).getTime();
            break;
          case 'graduation_date':
            const dateA = a.graduation_date ? new Date(a.graduation_date).getTime() : 0;
            const dateB = b.graduation_date ? new Date(b.graduation_date).getTime() : 0;
            comparison = dateA - dateB;
            break;
          case 'student_name':
            comparison = a.student_name.localeCompare(b.student_name);
            break;
          case 'institution_name':
            comparison = a.institution_name.localeCompare(b.institution_name);
            break;
          case 'gpa':
            const gpaA = a.gpa || 0;
            const gpaB = b.gpa || 0;
            comparison = gpaA - gpaB;
            break;
        }

        if (comparison !== 0) {
          return sortOption.direction === 'desc' ? -comparison : comparison;
        }
      }

      return 0;
    });
  }

  // Sort by relevance score
  private static sortByRelevance(results: CertificateSearchResult[], query: string): CertificateSearchResult[] {
    return results.map(cert => {
      cert.relevance_score = this.calculateRelevanceScore(cert, query);
      return cert;
    }).sort((a, b) => (b.relevance_score || 0) - (a.relevance_score || 0));
  }

  // Calculate relevance score based on query match
  private static calculateRelevanceScore(cert: CertificateSearchResult, query: string): number {
    const normalizedQuery = query.toLowerCase();
    let score = 0;

    // Exact matches in important fields get higher scores
    if (cert.student_name.toLowerCase().includes(normalizedQuery)) score += 10;
    if (cert.course_name.toLowerCase().includes(normalizedQuery)) score += 8;
    if (cert.institution_name.toLowerCase().includes(normalizedQuery)) score += 6;
    if (cert.degree_type.toLowerCase().includes(normalizedQuery)) score += 4;
    if (cert.certificate_type.toLowerCase().includes(normalizedQuery)) score += 3;

    // Bonus for verified certificates
    if (cert.verification_status === 'verified') score += 2;
    if (cert.blockchain_verified) score += 3;

    // Recent certificates get slight boost
    const daysSinceIssue = (Date.now() - new Date(cert.issue_date).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceIssue < 365) score += 1;

    return score;
  }

  // Apply highlighting to search results
  private static applyHighlighting(results: CertificateSearchResult[], query: string): CertificateSearchResult[] {
    const highlightTag = (text: string, query: string): string => {
      const regex = new RegExp(`(${query})`, 'gi');
      return text.replace(regex, '<mark>$1</mark>');
    };

    return results.map(cert => {
      cert.highlight_snippets = [];
      cert.matched_fields = [];

      // Check each field for matches and create highlight snippets
      const fieldsToCheck = [
        { field: 'student_name', value: cert.student_name },
        { field: 'course_name', value: cert.course_name },
        { field: 'institution_name', value: cert.institution_name },
        { field: 'degree_type', value: cert.degree_type }
      ];

      fieldsToCheck.forEach(({ field, value }) => {
        if (value.toLowerCase().includes(query.toLowerCase())) {
          cert.matched_fields!.push(field);
          cert.highlight_snippets!.push(highlightTag(value, query));
        }
      });

      return cert;
    });
  }

  // Generate search facets for filtering
  private static generateFacets(allResults: CertificateSearchResult[], currentFilters: CertificateSearchFilters): CertificateSearchFacets {
    // Count occurrences for each facet category
    const institutionCounts = new Map<string, { name: string; id: string; count: number }>();
    const typeCounts = new Map<string, number>();
    const countryCounts = new Map<string, number>();
    const statusCounts = new Map<string, number>();
    const yearCounts = new Map<number, number>();
    const degreeCounts = new Map<string, number>();
    const instTypeCounts = new Map<string, number>();
    const langCounts = new Map<string, number>();

    allResults.forEach(cert => {
      // Institutions
      const instKey = `${cert.institution_id}-${cert.institution_name}`;
      if (!institutionCounts.has(instKey)) {
        institutionCounts.set(instKey, { name: cert.institution_name, id: cert.institution_id, count: 0 });
      }
      institutionCounts.get(instKey)!.count++;

      // Certificate types
      typeCounts.set(cert.certificate_type, (typeCounts.get(cert.certificate_type) || 0) + 1);

      // Countries
      countryCounts.set(cert.country, (countryCounts.get(cert.country) || 0) + 1);

      // Verification status
      statusCounts.set(cert.verification_status, (statusCounts.get(cert.verification_status) || 0) + 1);

      // Issue years
      const year = new Date(cert.issue_date).getFullYear();
      yearCounts.set(year, (yearCounts.get(year) || 0) + 1);

      // Degree types
      degreeCounts.set(cert.degree_type, (degreeCounts.get(cert.degree_type) || 0) + 1);

      // Languages
      langCounts.set(cert.language, (langCounts.get(cert.language) || 0) + 1);
    });

    return {
      institutions: Array.from(institutionCounts.values()).sort((a, b) => b.count - a.count).slice(0, 20),
      certificate_types: Array.from(typeCounts.entries()).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
      countries: Array.from(countryCounts.entries()).map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count),
      verification_status: Array.from(statusCounts.entries()).map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count),
      issue_years: Array.from(yearCounts.entries()).map(([year, count]) => ({ year, count })).sort((a, b) => b.year - a.year),
      degree_types: Array.from(degreeCounts.entries()).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
      institution_types: Array.from(instTypeCounts.entries()).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
      languages: Array.from(langCounts.entries()).map(([language, count]) => ({ language, count })).sort((a, b) => b.count - a.count)
    };
  }

  // Generate search suggestions
  private static generateSuggestions(query: string, resultCount: number): string[] {
    if (resultCount > 0) return []; // No suggestions needed if we have results

    const suggestions: string[] = [];
    const commonTypos: Record<string, string> = {
      'univeristy': 'university',
      'collge': 'college',
      'degre': 'degree',
      'bachleor': 'bachelor',
      'mastter': 'master',
      'doctrate': 'doctorate',
      'gradution': 'graduation'
    };

    // Check for common typos
    Object.entries(commonTypos).forEach(([typo, correct]) => {
      if (query.toLowerCase().includes(typo)) {
        suggestions.push(query.replace(new RegExp(typo, 'gi'), correct));
      }
    });

    // Suggest broader search terms
    if (query.length > 10) {
      suggestions.push('Try shorter, more general terms');
    }

    // Suggest removing filters
    suggestions.push('Try removing some filters');
    suggestions.push('Check spelling of search terms');

    return suggestions.slice(0, 3);
  }

  // Saved searches functionality
  static async saveSearch(search: Omit<SavedSearch, 'id' | 'created_at' | 'updated_at' | 'execution_count'>): Promise<SavedSearch> {
    const id = `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const savedSearch: SavedSearch = {
      ...search,
      id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      execution_count: 0
    };

    this.savedSearches.set(id, savedSearch);
    return savedSearch;
  }

  static async getSavedSearches(user_id: string): Promise<SavedSearch[]> {
    return Array.from(this.savedSearches.values())
      .filter(search => search.user_id === user_id || search.is_public)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }

  static async deleteSavedSearch(id: string, user_id: string): Promise<boolean> {
    const search = this.savedSearches.get(id);
    if (search && search.user_id === user_id) {
      this.savedSearches.delete(id);
      return true;
    }
    return false;
  }

  static async executeSearch(savedSearchId: string): Promise<CertificateSearchResponse> {
    const search = this.savedSearches.get(savedSearchId);
    if (!search) {
      throw new Error('Saved search not found');
    }

    // Update execution count and last executed time
    search.execution_count++;
    search.last_executed = new Date().toISOString();

    return this.searchCertificates({
      filters: search.filters,
      sort: search.sort,
      facets: true,
      highlight: !!search.filters.query
    });
  }

  // Initialize mock data
  private static initializeMockData(): void {
    this.mockCertificates = [
      {
        certificate_id: 'cert_001',
        student_name: 'Alice Johnson',
        course_name: 'Computer Science',
        institution_name: 'Harvard University',
        institution_id: 'inst_mock_1',
        degree_type: 'Bachelor of Science',
        certificate_type: 'degree',
        issue_date: '2024-05-15',
        graduation_date: '2024-05-15',
        verification_status: 'verified',
        fraud_check_status: 'passed',
        blockchain_verified: true,
        file_type: 'pdf',
        gpa: 3.8,
        honors: 'Cum Laude',
        grade_classification: 'first_class',
        country: 'United States',
        language: 'English',
        tags: ['computer-science', 'undergraduate', 'stem'],
        created_at: '2024-05-16T10:00:00Z',
        updated_at: '2024-05-16T10:00:00Z'
      },
      {
        certificate_id: 'cert_002',
        student_name: 'Bob Smith',
        course_name: 'Data Science',
        institution_name: 'Massachusetts Institute of Technology',
        institution_id: 'inst_mock_2',
        degree_type: 'Master of Science',
        certificate_type: 'degree',
        issue_date: '2024-06-20',
        graduation_date: '2024-06-20',
        verification_status: 'verified',
        fraud_check_status: 'passed',
        blockchain_verified: true,
        file_type: 'pdf',
        gpa: 3.9,
        honors: 'Magna Cum Laude',
        grade_classification: 'first_class',
        country: 'United States',
        language: 'English',
        tags: ['data-science', 'graduate', 'ai', 'machine-learning'],
        created_at: '2024-06-21T14:30:00Z',
        updated_at: '2024-06-21T14:30:00Z'
      },
      {
        certificate_id: 'cert_003',
        student_name: 'Carol Williams',
        course_name: 'Business Administration',
        institution_name: 'University of Oxford',
        institution_id: 'inst_mock_3',
        degree_type: 'Master of Business Administration',
        certificate_type: 'degree',
        issue_date: '2024-07-10',
        graduation_date: '2024-07-10',
        verification_status: 'verified',
        fraud_check_status: 'passed',
        blockchain_verified: false,
        file_type: 'pdf',
        gpa: 3.7,
        honors: 'Cum Laude',
        grade_classification: 'upper_second',
        country: 'United Kingdom',
        language: 'English',
        tags: ['business', 'mba', 'management', 'graduate'],
        created_at: '2024-07-11T09:15:00Z',
        updated_at: '2024-07-11T09:15:00Z'
      },
      {
        certificate_id: 'cert_004',
        student_name: 'David Brown',
        course_name: 'Mechanical Engineering',
        institution_name: 'Stanford University',
        institution_id: 'inst_mock_4',
        degree_type: 'Bachelor of Engineering',
        certificate_type: 'degree',
        issue_date: '2024-05-30',
        graduation_date: '2024-05-30',
        verification_status: 'pending',
        fraud_check_status: 'passed',
        blockchain_verified: false,
        file_type: 'image',
        gpa: 3.6,
        country: 'United States',
        language: 'English',
        tags: ['engineering', 'mechanical', 'undergraduate'],
        created_at: '2024-05-31T16:45:00Z',
        updated_at: '2024-05-31T16:45:00Z'
      },
      {
        certificate_id: 'cert_005',
        student_name: 'Eva Martinez',
        course_name: 'Psychology',
        institution_name: 'University of Toronto',
        institution_id: 'inst_mock_5',
        degree_type: 'Bachelor of Arts',
        certificate_type: 'degree',
        issue_date: '2024-06-15',
        graduation_date: '2024-06-15',
        verification_status: 'verified',
        fraud_check_status: 'passed',
        blockchain_verified: true,
        file_type: 'pdf',
        gpa: 3.8,
        honors: 'Cum Laude',
        grade_classification: 'first_class',
        country: 'Canada',
        language: 'English',
        tags: ['psychology', 'arts', 'undergraduate', 'behavioral-science'],
        created_at: '2024-06-16T11:20:00Z',
        updated_at: '2024-06-16T11:20:00Z'
      },
      {
        certificate_id: 'cert_006',
        student_name: 'Frank Chen',
        course_name: 'Artificial Intelligence',
        institution_name: 'Technical University of Munich',
        institution_id: 'inst_mock_6',
        degree_type: 'Master of Science',
        certificate_type: 'degree',
        issue_date: '2024-08-01',
        graduation_date: '2024-08-01',
        verification_status: 'verified',
        fraud_check_status: 'passed',
        blockchain_verified: true,
        file_type: 'pdf',
        gpa: 1.2, // German grading system (1.0 is best)
        honors: 'Summa Cum Laude',
        grade_classification: 'first_class',
        country: 'Germany',
        language: 'English',
        tags: ['ai', 'artificial-intelligence', 'graduate', 'computer-science'],
        created_at: '2024-08-02T08:30:00Z',
        updated_at: '2024-08-02T08:30:00Z'
      },
      {
        certificate_id: 'cert_007',
        student_name: 'Grace Lee',
        course_name: 'Medicine',
        institution_name: 'Indian Institute of Technology Delhi',
        institution_id: 'inst_mock_7',
        degree_type: 'Bachelor of Medicine',
        certificate_type: 'degree',
        issue_date: '2024-04-20',
        graduation_date: '2024-04-20',
        verification_status: 'verified',
        fraud_check_status: 'flagged',
        blockchain_verified: false,
        file_type: 'pdf',
        gpa: 8.9, // 10-point scale
        grade_classification: 'first_class',
        country: 'India',
        language: 'English',
        tags: ['medicine', 'healthcare', 'undergraduate', 'mbbs'],
        created_at: '2024-04-21T13:10:00Z',
        updated_at: '2024-04-21T13:10:00Z'
      },
      {
        certificate_id: 'cert_008',
        student_name: 'Henry Wong',
        course_name: 'Finance',
        institution_name: 'National University of Singapore',
        institution_id: 'inst_mock_8',
        degree_type: 'Master of Finance',
        certificate_type: 'degree',
        issue_date: '2024-07-25',
        graduation_date: '2024-07-25',
        verification_status: 'verified',
        fraud_check_status: 'passed',
        blockchain_verified: true,
        file_type: 'pdf',
        gpa: 4.8, // 5-point scale
        honors: 'Distinction',
        grade_classification: 'first_class',
        country: 'Singapore',
        language: 'English',
        tags: ['finance', 'business', 'graduate', 'economics'],
        created_at: '2024-07-26T15:45:00Z',
        updated_at: '2024-07-26T15:45:00Z'
      }
    ];
  }
}