import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import {
  GraduationCap,
  Building2,
  MapPin,
  Calendar,
  Star,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Eye,
  Download,
  Share2,
  Bookmark,
  ExternalLink,
  Award,
  FileText,
  Hash,
  Zap,
  Globe,
  Users,
  TrendingUp,
  Search,
  RotateCcw,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { CertificateSearchResult, CertificateSearchFacets } from '../lib/searchService';

interface SearchResultsDisplayProps {
  results: CertificateSearchResult[];
  totalCount: number;
  filteredCount: number;
  facets?: CertificateSearchFacets;
  searchTime?: number;
  loading?: boolean;
  onResultClick?: (result: CertificateSearchResult) => void;
  onDownload?: (result: CertificateSearchResult) => void;
  onShare?: (result: CertificateSearchResult) => void;
  onBookmark?: (result: CertificateSearchResult) => void;
  onFacetSelect?: (facetType: string, value: string) => void;
  showFacets?: boolean;
  compact?: boolean;
}

export const SearchResultsDisplay: React.FC<SearchResultsDisplayProps> = ({
  results,
  totalCount,
  filteredCount,
  facets,
  searchTime = 0,
  loading = false,
  onResultClick,
  onDownload,
  onShare,
  onBookmark,
  onFacetSelect,
  showFacets = true,
  compact = false
}) => {
  const [expandedResults, setExpandedResults] = useState<Set<string>>(new Set());
  const [selectedResults, setSelectedResults] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedResults);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedResults(newExpanded);
  };

  const toggleSelected = (id: string) => {
    const newSelected = new Set(selectedResults);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedResults(newSelected);
  };

  const getVerificationStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getVerificationStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const highlightText = (text: string, highlights?: string[]) => {
    if (!highlights || highlights.length === 0) return text;
    
    let highlightedText = text;
    highlights.forEach(highlight => {
      const regex = new RegExp(`(${highlight})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
    });
    
    return <span dangerouslySetInnerHTML={{ __html: highlightedText }} />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getFacetIcon = (facetType: string) => {
    switch (facetType) {
      case 'institution_name':
        return <Building2 className="h-4 w-4" />;
      case 'certificate_type':
        return <GraduationCap className="h-4 w-4" />;
      case 'verification_status':
        return <Shield className="h-4 w-4" />;
      case 'institution_country':
        return <MapPin className="h-4 w-4" />;
      case 'degree_type':
        return <Award className="h-4 w-4" />;
      default:
        return <Hash className="h-4 w-4" />;
    }
  };

  const sortedFacets = useMemo(() => {
    if (!facets) return {};
    
    const sorted: Record<string, Array<{ value: string; count: number }>> = {};
    Object.entries(facets).forEach(([key, values]) => {
      sorted[key] = values.sort((a, b) => b.count - a.count);
    });
    return sorted;
  }, [facets]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">No certificates found</h3>
              <p className="mt-2 text-sm text-gray-500">
                Try adjusting your search criteria or filters to find more results.
              </p>
            </div>
            <div className="flex justify-center space-x-2">
              <Button variant="outline" onClick={() => window.location.reload()}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Search
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-lg font-semibold">
                {filteredCount.toLocaleString()} Results
              </span>
              {totalCount !== filteredCount && (
                <span className="text-sm text-muted-foreground">
                  of {totalCount.toLocaleString()} total certificates
                </span>
              )}
              <span className="text-sm text-muted-foreground">
                • Found in {searchTime}ms
              </span>
            </div>
            
            {selectedResults.size > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">
                  {selectedResults.size} selected
                </span>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download Selected
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Selected
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Facets Sidebar */}
        {showFacets && facets && Object.keys(sortedFacets).length > 0 && (
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Refine Results</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-96 px-4">
                  <div className="space-y-4">
                    {Object.entries(sortedFacets).map(([facetType, values]) => (
                      <div key={facetType}>
                        <h4 className="text-sm font-medium mb-2 flex items-center space-x-2">
                          {getFacetIcon(facetType)}
                          <span className="capitalize">
                            {facetType.replace(/_/g, ' ')}
                          </span>
                        </h4>
                        <div className="space-y-1">
                          {values.slice(0, 5).map(({ value, count }) => (
                            <button
                              key={value}
                              className="w-full text-left px-2 py-1 text-sm rounded hover:bg-gray-100 flex items-center justify-between"
                              onClick={() => onFacetSelect?.(facetType, value)}
                            >
                              <span className="truncate flex-1">{value}</span>
                              <Badge variant="secondary" className="ml-2 text-xs">
                                {count}
                              </Badge>
                            </button>
                          ))}
                          {values.length > 5 && (
                            <button className="w-full text-left px-2 py-1 text-sm text-blue-600 hover:text-blue-700">
                              Show {values.length - 5} more...
                            </button>
                          )}
                        </div>
                        <Separator className="mt-3" />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Results List */}
        <div className={showFacets ? "lg:col-span-3" : "lg:col-span-4"}>
          <div className="space-y-4">
            {results.map((result, index) => {
              const isExpanded = expandedResults.has(result.certificate_id);
              const isSelected = selectedResults.has(result.certificate_id);

              return (
                <Card 
                  key={result.certificate_id} 
                  className={`transition-all duration-200 ${
                    isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                  } ${compact ? 'p-2' : ''}`}
                >
                  <CardContent className={compact ? "p-4" : "p-6"}>
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelected(result.certificate_id)}
                                className="mt-1"
                              />
                            </div>
                            
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                                <button
                                  className="text-left hover:text-blue-600 transition-colors"
                                  onClick={() => onResultClick?.(result)}
                                >
                                  {highlightText(result.student_name, result.highlight_snippets)}
                                </button>
                                {result.blockchain_verified && (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <Shield className="h-4 w-4 text-blue-600" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Blockchain Verified
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                )}
                              </h3>

                              <div className="mt-1 flex items-center space-x-4 text-sm text-gray-600">
                                <div className="flex items-center space-x-1">
                                  <Building2 className="h-4 w-4" />
                                  <span>{highlightText(result.institution_name, result.highlight_snippets)}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <MapPin className="h-4 w-4" />
                                  <span>{result.country}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-4 w-4" />
                                  <span>{formatDate(result.issue_date)}</span>
                                </div>
                              </div>

                              <div className="mt-2 flex items-center space-x-3">
                                <Badge 
                                  variant="outline" 
                                  className={getVerificationStatusColor(result.verification_status)}
                                >
                                  {getVerificationStatusIcon(result.verification_status)}
                                  <span className="ml-1 capitalize">{result.verification_status}</span>
                                </Badge>
                                
                                <Badge variant="secondary">
                                  <GraduationCap className="h-3 w-3 mr-1" />
                                  {result.certificate_type}
                                </Badge>

                                {result.gpa && (
                                  <Badge variant="outline">
                                    <Star className="h-3 w-3 mr-1" />
                                    GPA: {result.gpa}
                                  </Badge>
                                )}

                                <div className="flex items-center text-xs text-gray-500">
                                  <TrendingUp className="h-3 w-3 mr-1" />
                                  Score: {result.relevance_score.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2 ml-4">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => onResultClick?.(result)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>View Details</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => onDownload?.(result)}>
                                  <Download className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Download</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => onShare?.(result)}>
                                  <Share2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Share</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => onBookmark?.(result)}>
                                  <Bookmark className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Bookmark</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleExpanded(result.certificate_id)}
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Certificate Details</h4>
                              <div className="space-y-1 text-sm">
                                <div><strong>Course:</strong> {highlightText(result.course_name, result.highlight_snippets)}</div>
                                {result.degree_type && (
                                  <div><strong>Degree:</strong> {result.degree_type}</div>
                                )}
                                {result.graduation_date && (
                                  <div><strong>Graduation:</strong> {formatDate(result.graduation_date)}</div>
                                )}
                                {result.honors && (
                                  <div><strong>Honors:</strong> {result.honors}</div>
                                )}
                              </div>
                            </div>

                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Verification Details</h4>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center space-x-2">
                                  <strong>Blockchain:</strong>
                                  {result.blockchain_verified ? (
                                    <span className="text-green-600 flex items-center">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Verified
                                    </span>
                                  ) : (
                                    <span className="text-gray-500">Not verified</span>
                                  )}
                                </div>
                                <div><strong>Fraud Check:</strong> {result.fraud_check_status || 'Not checked'}</div>
                                <div className="flex items-center space-x-1">
                                  <strong>Certificate ID:</strong>
                                  <code className="text-xs bg-gray-100 px-1 rounded">{result.certificate_id.substring(0, 16)}...</code>
                                  <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                                    <ExternalLink className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Tags */}
                          {result.tags && result.tags.length > 0 && (
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Tags</h4>
                              <div className="flex flex-wrap gap-1">
                                {result.tags.map(tag => (
                                  <Badge key={tag} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* File Information */}
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">File Information</h4>
                            <div className="flex items-center space-x-4 text-sm">
                              <div className="flex items-center space-x-1">
                                <FileText className="h-4 w-4" />
                                <span>Type: {result.file_type?.toUpperCase() || 'Unknown'}</span>
                              </div>
                              {result.language && (
                                <div className="flex items-center space-x-1">
                                  <Globe className="h-4 w-4" />
                                  <span>{result.language}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};