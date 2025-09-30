import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Separator } from '../components/ui/separator';
import { Alert, AlertDescription } from '../components/ui/alert';
import { ScrollArea } from '../components/ui/scroll-area';
import {
  Search,
  BookmarkPlus,
  History,
  TrendingUp,
  Share2,
  Download,
  Settings,
  HelpCircle,
  Lightbulb,
  Clock,
  Star,
  Filter,
  RefreshCw
} from 'lucide-react';

import { AdvancedSearchComponent } from '../components/AdvancedSearchComponent';
import { SearchResultsDisplay } from '../components/SearchResultsDisplay';
import { useSavedSearches, useSearchHistory } from '../hooks/useSearch';
import { CertificateSearchResult, CertificateSearchFilters, SavedSearch } from '../lib/searchService';

const AdvancedSearchPage: React.FC = () => {
  const [currentResults, setCurrentResults] = useState<CertificateSearchResult[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [activeFilters, setActiveFilters] = useState<CertificateSearchFilters>({});
  const [searchTime, setSearchTime] = useState(0);
  const [facets, setFacets] = useState<any>({});

  const {
    savedSearches,
    saveSearch,
    deleteSearch,
    executeSearch,
    isLoading: savedSearchesLoading
  } = useSavedSearches('user-id-123');

  const {
    recentSearches,
    searchAnalytics,
    clearHistory
  } = useSearchHistory();

  // Handle search results update
  const handleResultsUpdate = useCallback((results: CertificateSearchResult[], total: number) => {
    setCurrentResults(results);
    setTotalCount(total);
  }, []);

  // Handle filters change
  const handleFiltersChange = useCallback((filters: CertificateSearchFilters) => {
    setActiveFilters(filters);
  }, []);

  // Handle result actions
  const handleResultClick = useCallback((result: CertificateSearchResult) => {
    // Navigate to certificate detail page
    console.log('View certificate:', result.certificate_id);
    // You would typically navigate here: navigate(`/certificate/${result.certificate_id}`);
  }, []);

  const handleDownload = useCallback((result: CertificateSearchResult) => {
    console.log('Download certificate:', result.certificate_id);
    // Implement download logic
  }, []);

  const handleShare = useCallback((result: CertificateSearchResult) => {
    console.log('Share certificate:', result.certificate_id);
    // Implement sharing logic
  }, []);

  const handleBookmark = useCallback((result: CertificateSearchResult) => {
    console.log('Bookmark certificate:', result.certificate_id);
    // Implement bookmark logic
  }, []);

  const handleFacetSelect = useCallback((facetType: string, value: string) => {
    const newFilters = { ...activeFilters };
    (newFilters as any)[facetType] = value;
    setActiveFilters(newFilters);
  }, [activeFilters]);

  // Save current search
  const handleSaveSearch = useCallback(async () => {
    const searchName = prompt('Enter a name for this search:');
    if (searchName && searchName.trim()) {
      try {
        await saveSearch(searchName.trim(), activeFilters, [], {
          description: `Search with ${Object.keys(activeFilters).length} filters`
        });
        alert('Search saved successfully!');
      } catch (error) {
        alert('Failed to save search');
      }
    }
  }, [activeFilters, saveSearch]);

  // Execute a saved search
  const handleExecuteSavedSearch = useCallback(async (savedSearch: SavedSearch) => {
    try {
      await executeSearch(savedSearch.id);
      setActiveFilters(savedSearch.filters);
    } catch (error) {
      console.error('Failed to execute saved search:', error);
    }
  }, [executeSearch]);

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
              <Search className="h-8 w-8 text-blue-600" />
              <span>Advanced Certificate Search</span>
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Discover and verify certificates with powerful search and filtering tools
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            {Object.keys(activeFilters).length > 0 && (
              <Button variant="outline" onClick={handleSaveSearch}>
                <BookmarkPlus className="h-4 w-4 mr-2" />
                Save Search
              </Button>
            )}
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="outline">
              <HelpCircle className="h-4 w-4 mr-2" />
              Help
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{totalCount.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Certificates</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{currentResults.length.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Search Results</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{searchAnalytics.totalSearches}</div>
              <div className="text-sm text-gray-600">Your Searches</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{savedSearches.length}</div>
              <div className="text-sm text-gray-600">Saved Searches</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-6">
        {/* Main Search Interface */}
        <AdvancedSearchComponent
          onResultsUpdate={handleResultsUpdate}
          onFiltersChange={handleFiltersChange}
          defaultFilters={activeFilters}
        />

        {/* Search Tabs */}
        <Tabs defaultValue="results" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="results" className="flex items-center space-x-2">
              <Search className="h-4 w-4" />
              <span>Results</span>
              {currentResults.length > 0 && (
                <Badge variant="secondary">{currentResults.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="saved" className="flex items-center space-x-2">
              <Star className="h-4 w-4" />
              <span>Saved</span>
              {savedSearches.length > 0 && (
                <Badge variant="secondary">{savedSearches.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center space-x-2">
              <History className="h-4 w-4" />
              <span>History</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Analytics</span>
            </TabsTrigger>
          </TabsList>

          {/* Search Results Tab */}
          <TabsContent value="results" className="space-y-6">
            {currentResults.length > 0 ? (
              <SearchResultsDisplay
                results={currentResults}
                totalCount={totalCount}
                filteredCount={currentResults.length}
                facets={facets}
                searchTime={searchTime}
                onResultClick={handleResultClick}
                onDownload={handleDownload}
                onShare={handleShare}
                onBookmark={handleBookmark}
                onFacetSelect={handleFacetSelect}
                showFacets={true}
              />
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <Search className="h-8 w-8 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">Ready to Search</h3>
                      <p className="mt-2 text-sm text-gray-500">
                        Use the search bar above to find certificates, or browse popular searches below.
                      </p>
                    </div>
                    
                    {/* Sample Popular Searches */}
                    <div className="mt-6">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Popular Searches:</h4>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {['Computer Science', 'MBA', 'Engineering', 'Medicine', 'Law', 'Psychology'].map((search, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            className="text-sm"
                            onClick={() => {
                              // Trigger a quick search
                              console.log('Execute popular search:', search);
                            }}
                          >
                            {search}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Saved Searches Tab */}
          <TabsContent value="saved" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Star className="h-5 w-5" />
                  <span>Saved Searches</span>
                  <Badge variant="secondary">{savedSearches.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {savedSearches.length > 0 ? (
                  <div className="space-y-4">
                    {savedSearches.map((savedSearch) => (
                      <div key={savedSearch.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{savedSearch.name}</h4>
                            {savedSearch.description && (
                              <p className="text-sm text-gray-600 mt-1">{savedSearch.description}</p>
                            )}
                            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                              <span>Created: {new Date(savedSearch.created_at).toLocaleDateString()}</span>
                              <span>Executed: {savedSearch.execution_count} times</span>
                              {savedSearch.last_executed && (
                                <span>Last run: {new Date(savedSearch.last_executed).toLocaleDateString()}</span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {Object.entries(savedSearch.filters).map(([key, value], index) => (
                                value && (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {key}: {String(value)}
                                  </Badge>
                                )
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 ml-4">
                            <Button
                              size="sm"
                              onClick={() => handleExecuteSavedSearch(savedSearch)}
                              disabled={savedSearchesLoading}
                            >
                              <Search className="h-3 w-3 mr-1" />
                              Run
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (confirm('Delete this saved search?')) {
                                  deleteSearch(savedSearch.id);
                                }
                              }}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <Star className="h-6 w-6 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No Saved Searches</h3>
                    <p className="text-sm text-gray-500 mt-2">
                      Save your frequently used searches for quick access.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Search History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <History className="h-5 w-5" />
                    <span>Search History</span>
                  </div>
                  {recentSearches.length > 0 && (
                    <Button variant="outline" size="sm" onClick={clearHistory}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Clear History
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentSearches.length > 0 ? (
                  <ScrollArea className="h-96">
                    <div className="space-y-2">
                      {recentSearches.map((search, index) => (
                        <div 
                          key={index} 
                          className="flex items-center justify-between p-3 border rounded hover:bg-gray-50 cursor-pointer"
                          onClick={() => {
                            // Execute the search again
                            console.log('Re-execute search:', search);
                          }}
                        >
                          <div className="flex items-center space-x-3">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span className="font-mono text-sm">{search}</span>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Search className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <History className="h-6 w-6 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No Search History</h3>
                    <p className="text-sm text-gray-500 mt-2">
                      Your recent searches will appear here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Search Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Searches:</span>
                      <span className="font-semibold">{searchAnalytics.totalSearches}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Average Results:</span>
                      <span className="font-semibold">{searchAnalytics.avgResultsPerSearch}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Unique Search Terms:</span>
                      <span className="font-semibold">{searchAnalytics.topSearchTerms.length}</span>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Top Search Terms</h4>
                      <div className="space-y-1">
                        {searchAnalytics.topSearchTerms.slice(0, 5).map((termObj, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">{termObj.term}</span>
                            <Badge variant="outline">{termObj.count}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Search Tips</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <Lightbulb className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-gray-900">Use Specific Keywords</h4>
                        <p className="text-sm text-gray-600">
                          Search for specific institution names, degree types, or student names for better results.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <Filter className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-gray-900">Combine Filters</h4>
                        <p className="text-sm text-gray-600">
                          Use multiple filters together to narrow down your search results effectively.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <Star className="h-5 w-5 text-purple-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-gray-900">Save Frequent Searches</h4>
                        <p className="text-sm text-gray-600">
                          Save commonly used search criteria for quick access in the future.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdvancedSearchPage;