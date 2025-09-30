import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import {
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Calendar,
  GraduationCap,
  Building2,
  MapPin,
  Star,
  Clock,
  Shield,
  Hash,
  Tag,
  SlidersHorizontal,
  Bookmark,
  History,
  TrendingUp,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { useCertificateSearch, useAdvancedFilters, useSearchHistory, useSearchSuggestions } from '../hooks/useSearch';
import { CertificateSearchFilters, CertificateSearchSort } from '../lib/searchService';

interface AdvancedSearchComponentProps {
  onResultsUpdate?: (results: any[], totalCount: number) => void;
  onFiltersChange?: (filters: CertificateSearchFilters) => void;
  defaultFilters?: CertificateSearchFilters;
  compact?: boolean;
}

export const AdvancedSearchComponent: React.FC<AdvancedSearchComponentProps> = ({
  onResultsUpdate,
  onFiltersChange,
  defaultFilters = {},
  compact = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sortBy, setSortBy] = useState<CertificateSearchSort[]>([{ field: 'relevance', direction: 'desc' }]);
  const [isSearching, setIsSearching] = useState(false);

  const {
    results,
    totalCount,
    filteredCount,
    facets,
    searchTime,
    suggestions: searchSuggestions,
    hasMore,
    error,
    search,
    loadMore,
    quickSearch,
    clearFilters
  } = useCertificateSearch();

  const {
    filters,
    updateFilter,
    removeFilter,
    clearAllFilters,
    isValid,
    validationErrors,
    activeFilterCount
  } = useAdvancedFilters(onFiltersChange);

  const {
    recentSearches,
    searchAnalytics,
    addToHistory,
    clearHistory,
    updateAnalytics
  } = useSearchHistory();

  const {
    suggestions,
    isLoading: suggestionsLoading,
    getSuggestions,
    clearSuggestions
  } = useSearchSuggestions();

  // Initialize with default filters
  useEffect(() => {
    Object.entries(defaultFilters).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFilter(key as keyof CertificateSearchFilters, value);
      }
    });
  }, [defaultFilters, updateFilter]);

  // Update results when they change
  useEffect(() => {
    if (onResultsUpdate) {
      onResultsUpdate(results, totalCount);
    }
  }, [results, totalCount, onResultsUpdate]);

  // Handle search suggestions
  useEffect(() => {
    if (searchQuery.length >= 2) {
      getSuggestions(searchQuery);
    } else {
      clearSuggestions();
    }
  }, [searchQuery, getSuggestions, clearSuggestions]);

  const handleSearch = async () => {
    if (!isValid) return;

    setIsSearching(true);
    try {
      const searchFilters = { ...filters };
      if (searchQuery.trim()) {
        searchFilters.query = searchQuery.trim();
        addToHistory(searchQuery.trim());
      }

      const response = await search(searchFilters, sortBy, { reset: true });
      updateAnalytics(response.results.length, searchQuery);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleQuickSearch = async (query: string) => {
    setSearchQuery(query);
    setIsSearching(true);
    try {
      const response = await quickSearch(query);
      addToHistory(query);
      updateAnalytics(response.results.length, query);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSortChange = (field: string, direction: 'asc' | 'desc') => {
    const newSort: CertificateSearchSort[] = [{ field: field as any, direction }];
    setSortBy(newSort);
    if (results.length > 0) {
      handleSearch();
    }
  };

  const handleClearAll = () => {
    setSearchQuery('');
    clearAllFilters();
    clearSuggestions();
  };

  const getFilterDisplayName = (key: string, value: any): string => {
    const displayNames: Record<string, string> = {
      query: 'Search Query',
      institution_name: 'Institution',
      certificate_type: 'Certificate Type',
      verification_status: 'Verification Status',
      institution_country: 'Country',
      degree_type: 'Degree Type',
      student_name: 'Student Name',
      course_name: 'Course',
      issue_date_from: 'Issue Date From',
      issue_date_to: 'Issue Date To',
      min_gpa: 'Min GPA',
      max_gpa: 'Max GPA',
      blockchain_verified: 'Blockchain Verified',
      fraud_check_status: 'Fraud Check Status'
    };

    return displayNames[key] || key;
  };

  // Active filters display
  const activeFilters = useMemo(() => {
    const filterEntries = Object.entries(filters).filter(([_, value]) => 
      value !== undefined && value !== '' && 
      !(Array.isArray(value) && value.length === 0)
    );
    
    if (searchQuery) {
      filterEntries.unshift(['query', searchQuery]);
    }

    return filterEntries;
  }, [filters, searchQuery]);

  if (compact) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search certificates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
              {suggestions.length > 0 && (
                <div className="absolute top-full mt-1 w-full bg-white border rounded-md shadow-lg z-10">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="w-full px-3 py-2 text-left hover:bg-gray-100 text-sm"
                      onClick={() => handleQuickSearch(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button onClick={handleSearch} disabled={isSearching}>
              <Search className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => setShowAdvanced(!showAdvanced)}>
              <Filter className="h-4 w-4 mr-2" />
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Advanced Certificate Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student name, course, institution, or any keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10 pr-4"
            />
            
            {/* Search Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <div className="absolute top-full mt-1 w-full bg-white border rounded-md shadow-lg z-20 max-h-60 overflow-auto">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center space-x-2"
                    onClick={() => handleQuickSearch(suggestion)}
                  >
                    <Search className="h-3 w-3 text-muted-foreground" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={handleSearch} disabled={isSearching || !isValid}>
              {isSearching ? (
                <>
                  <Search className="h-4 w-4 mr-2 animate-pulse" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
            
            <Button variant="outline" onClick={() => setShowAdvanced(!showAdvanced)}>
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Advanced Filters
              {showAdvanced ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
            </Button>

            {activeFilterCount > 0 && (
              <Button variant="outline" onClick={handleClearAll}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Clear All ({activeFilterCount})
              </Button>
            )}

            {recentSearches.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Recent:</span>
                {recentSearches.slice(0, 3).map((search, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuickSearch(search)}
                    className="text-xs"
                  >
                    {search}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Active Filters Display */}
          {activeFilters.length > 0 && (
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Active Filters:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeFilters.map(([key, value], index) => (
                  <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                    <span>{getFilterDisplayName(key, value)}: {String(value)}</span>
                    <button
                      onClick={() => {
                        if (key === 'query') {
                          setSearchQuery('');
                        } else {
                          removeFilter(key as keyof CertificateSearchFilters);
                        }
                      }}
                      className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Validation Errors */}
          {!isValid && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Please fix the following errors:
                <ul className="mt-2 space-y-1">
                  {Object.entries(validationErrors).map(([field, error]) => (
                    <li key={field} className="text-sm">• {error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Search Error */}
          {error && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Advanced Filters Panel */}
      {showAdvanced && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Advanced Filters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="basic" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="academic">Academic</TabsTrigger>
                <TabsTrigger value="technical">Technical</TabsTrigger>
                <TabsTrigger value="dates">Dates</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="institution">Institution</Label>
                    <Input
                      id="institution"
                      placeholder="Enter institution name"
                      value={filters.institution_name || ''}
                      onChange={(e) => updateFilter('institution_name', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="certificateType">Certificate Type</Label>
                    <Select 
                      value={filters.certificate_type || ''} 
                      onValueChange={(value) => updateFilter('certificate_type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Types</SelectItem>
                        <SelectItem value="degree">Degree</SelectItem>
                        <SelectItem value="diploma">Diploma</SelectItem>
                        <SelectItem value="certificate">Certificate</SelectItem>
                        <SelectItem value="transcript">Transcript</SelectItem>
                        <SelectItem value="license">License</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Select 
                      value={filters.institution_country || ''} 
                      onValueChange={(value) => updateFilter('institution_country', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Countries</SelectItem>
                        <SelectItem value="United States">United States</SelectItem>
                        <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="Australia">Australia</SelectItem>
                        <SelectItem value="Germany">Germany</SelectItem>
                        <SelectItem value="India">India</SelectItem>
                        <SelectItem value="Singapore">Singapore</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="student">Student Name</Label>
                    <Input
                      id="student"
                      placeholder="Enter student name"
                      value={filters.student_name || ''}
                      onChange={(e) => updateFilter('student_name', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="course">Course/Program</Label>
                    <Input
                      id="course"
                      placeholder="Enter course name"
                      value={filters.course_name || ''}
                      onChange={(e) => updateFilter('course_name', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="verification">Verification Status</Label>
                    <Select 
                      value={filters.verification_status || ''} 
                      onValueChange={(value) => updateFilter('verification_status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Statuses</SelectItem>
                        <SelectItem value="verified">Verified</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="blockchain"
                      checked={filters.blockchain_verified || false}
                      onCheckedChange={(checked) => updateFilter('blockchain_verified', checked)}
                    />
                    <Label htmlFor="blockchain" className="flex items-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>Blockchain Verified Only</span>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="fraudCheck"
                      checked={filters.fraud_check_status === 'passed'}
                      onCheckedChange={(checked) => 
                        updateFilter('fraud_check_status', checked ? 'passed' : undefined)
                      }
                    />
                    <Label htmlFor="fraudCheck">Fraud Check Passed</Label>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="academic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="degreeType">Degree Type</Label>
                    <Input
                      id="degreeType"
                      placeholder="e.g., Bachelor of Science"
                      value={filters.degree_type || ''}
                      onChange={(e) => updateFilter('degree_type', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="subject">Subject Area</Label>
                    <Input
                      id="subject"
                      placeholder="e.g., Computer Science"
                      value={filters.subject_area || ''}
                      onChange={(e) => updateFilter('subject_area', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label>GPA Range</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="minGpa">Minimum GPA</Label>
                      <Input
                        id="minGpa"
                        type="number"
                        min="0"
                        max="4"
                        step="0.1"
                        placeholder="0.0"
                        value={filters.min_gpa || ''}
                        onChange={(e) => updateFilter('min_gpa', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className={validationErrors.min_gpa ? 'border-red-500' : ''}
                      />
                      {validationErrors.min_gpa && (
                        <p className="text-red-500 text-sm mt-1">{validationErrors.min_gpa}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="maxGpa">Maximum GPA</Label>
                      <Input
                        id="maxGpa"
                        type="number"
                        min="0"
                        max="4"
                        step="0.1"
                        placeholder="4.0"
                        value={filters.max_gpa || ''}
                        onChange={(e) => updateFilter('max_gpa', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className={validationErrors.max_gpa ? 'border-red-500' : ''}
                      />
                      {validationErrors.max_gpa && (
                        <p className="text-red-500 text-sm mt-1">{validationErrors.max_gpa}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="honors">Honors/Distinctions</Label>
                  <Select 
                    value={filters.honors?.[0] || ''} 
                    onValueChange={(value) => updateFilter('honors', value ? [value] : undefined)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select honors" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Filter</SelectItem>
                      <SelectItem value="Summa Cum Laude">Summa Cum Laude</SelectItem>
                      <SelectItem value="Magna Cum Laude">Magna Cum Laude</SelectItem>
                      <SelectItem value="Cum Laude">Cum Laude</SelectItem>
                      <SelectItem value="Distinction">Distinction</SelectItem>
                      <SelectItem value="Merit">Merit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>

              <TabsContent value="technical" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fileType">File Type</Label>
                    <Select 
                      value={filters.file_type || ''} 
                      onValueChange={(value) => updateFilter('file_type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select file type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Types</SelectItem>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="image">Image</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="language">Language</Label>
                    <Select 
                      value={filters.language || ''} 
                      onValueChange={(value) => updateFilter('language', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Languages</SelectItem>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Spanish">Spanish</SelectItem>
                        <SelectItem value="French">French</SelectItem>
                        <SelectItem value="German">German</SelectItem>
                        <SelectItem value="Chinese">Chinese</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasOcr"
                      checked={filters.has_ocr_data || false}
                      onCheckedChange={(checked) => updateFilter('has_ocr_data', checked)}
                    />
                    <Label htmlFor="hasOcr">Has OCR Data</Label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    placeholder="Enter comma-separated tags"
                    value={filters.tags?.join(', ') || ''}
                    onChange={(e) => 
                      updateFilter('tags', 
                        e.target.value ? e.target.value.split(',').map(tag => tag.trim()) : undefined
                      )
                    }
                  />
                </div>
              </TabsContent>

              <TabsContent value="dates" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label>Issue Date Range</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="issueDateFrom" className="text-sm">From</Label>
                        <Input
                          id="issueDateFrom"
                          type="date"
                          value={filters.issue_date_from || ''}
                          onChange={(e) => updateFilter('issue_date_from', e.target.value)}
                          className={validationErrors.issue_date_to ? 'border-red-500' : ''}
                        />
                      </div>
                      <div>
                        <Label htmlFor="issueDateTo" className="text-sm">To</Label>
                        <Input
                          id="issueDateTo"
                          type="date"
                          value={filters.issue_date_to || ''}
                          onChange={(e) => updateFilter('issue_date_to', e.target.value)}
                          className={validationErrors.issue_date_to ? 'border-red-500' : ''}
                        />
                        {validationErrors.issue_date_to && (
                          <p className="text-red-500 text-sm mt-1">{validationErrors.issue_date_to}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Graduation Date Range</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="gradDateFrom" className="text-sm">From</Label>
                        <Input
                          id="gradDateFrom"
                          type="date"
                          value={filters.graduation_date_from || ''}
                          onChange={(e) => updateFilter('graduation_date_from', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="gradDateTo" className="text-sm">To</Label>
                        <Input
                          id="gradDateTo"
                          type="date"
                          value={filters.graduation_date_to || ''}
                          onChange={(e) => updateFilter('graduation_date_to', e.target.value)}
                          className={validationErrors.graduation_date_to ? 'border-red-500' : ''}
                        />
                        {validationErrors.graduation_date_to && (
                          <p className="text-red-500 text-sm mt-1">{validationErrors.graduation_date_to}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Search Results Summary */}
      {results.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">
                  Showing {results.length} of {filteredCount.toLocaleString()} results
                  {totalCount !== filteredCount && ` (${totalCount.toLocaleString()} total)`}
                </span>
                <span className="text-sm text-muted-foreground">
                  Search took {searchTime}ms
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Label htmlFor="sortBy" className="text-sm">Sort by:</Label>
                <Select 
                  value={`${sortBy[0]?.field || 'relevance'}-${sortBy[0]?.direction || 'desc'}`}
                  onValueChange={(value) => {
                    const [field, direction] = value.split('-');
                    handleSortChange(field, direction as 'asc' | 'desc');
                  }}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance-desc">Relevance</SelectItem>
                    <SelectItem value="created_at-desc">Newest First</SelectItem>
                    <SelectItem value="created_at-asc">Oldest First</SelectItem>
                    <SelectItem value="student_name-asc">Student Name (A-Z)</SelectItem>
                    <SelectItem value="student_name-desc">Student Name (Z-A)</SelectItem>
                    <SelectItem value="institution_name-asc">Institution (A-Z)</SelectItem>
                    <SelectItem value="issue_date-desc">Issue Date (Newest)</SelectItem>
                    <SelectItem value="gpa-desc">Highest GPA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hasMore && (
              <div className="mt-4 text-center">
                <Button variant="outline" onClick={loadMore}>
                  Load More Results
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Search Analytics (if results exist) */}
      {searchAnalytics.totalSearches > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Search Analytics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{searchAnalytics.totalSearches}</div>
                <div className="text-sm text-muted-foreground">Total Searches</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{searchAnalytics.avgResultsPerSearch}</div>
                <div className="text-sm text-muted-foreground">Avg Results</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{searchAnalytics.topSearchTerms.length}</div>
                <div className="text-sm text-muted-foreground">Unique Terms</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{recentSearches.length}</div>
                <div className="text-sm text-muted-foreground">Recent Searches</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};