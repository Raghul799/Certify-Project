import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import {
  Search,
  Filter,
  Building2,
  Globe,
  MapPin,
  Users,
  CheckCircle,
  AlertTriangle,
  Star,
  ExternalLink,
  Mail,
  Phone,
  Calendar,
  TrendingUp,
  Shield,
  FileText,
  X
} from 'lucide-react';
import { useInstitutionSearch } from '../hooks/useInstitution';
import { InstitutionProfile } from '../lib/institutionService';

interface SearchFilters {
  country?: string;
  verificationStatus?: string;
  institutionType?: string;
  minReputationScore?: number;
  verified?: boolean;
}

export const InstitutionSearchComponent: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionProfile | null>(null);
  
  const { 
    isSearching: isLoading, 
    institutions, 
    total: totalCount, 
    searchInstitutions, 
    error, 
    reset 
  } = useInstitutionSearch();

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm.trim() || Object.keys(filters).length > 0) {
        searchInstitutions(
          searchTerm || undefined,
          filters.country,
          filters.verified || false
        );
      } else {
        reset();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, filters, searchInstitutions, reset]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'rejected':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'suspended':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getReputationColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter(value => value !== undefined && value !== null).length;
  }, [filters]);

  const InstitutionCard: React.FC<{ institution: InstitutionProfile }> = ({ institution }) => (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-blue-500"
      onClick={() => setSelectedInstitution(institution)}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            {institution.logo_url && (
              <img
                src={institution.logo_url}
                alt={`${institution.name} logo`}
                className="h-12 w-12 object-contain border rounded"
              />
            )}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="font-semibold text-lg">{institution.name}</h3>
                {institution.is_verified && (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                )}
              </div>
              
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <span>{institution.domain}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-0 h-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(institution.website, '_blank');
                    }}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4" />
                  <span>{institution.country}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building2 className="h-4 w-4" />
                  <span className="capitalize">{institution.institution_type}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 mt-3">
                <div className="flex items-center space-x-1">
                  <Star className={`h-4 w-4 ${getReputationColor(institution.reputation_score)}`} />
                  <span className={`text-sm font-medium ${getReputationColor(institution.reputation_score)}`}>
                    {institution.reputation_score}
                  </span>
                </div>
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>{institution.total_certificates} certificates</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <Badge 
              variant="outline" 
              className={getStatusColor(institution.verification_status)}
            >
              {institution.verification_status.charAt(0).toUpperCase() + institution.verification_status.slice(1)}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Since {new Date(institution.created_at).getFullYear()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const InstitutionDetailModal: React.FC<{ institution: InstitutionProfile }> = ({ institution }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-auto">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              {institution.logo_url && (
                <img
                  src={institution.logo_url}
                  alt={`${institution.name} logo`}
                  className="h-16 w-16 object-contain border rounded"
                />
              )}
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="h-6 w-6" />
                  <span>{institution.name}</span>
                  {institution.is_verified && (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  )}
                </CardTitle>
                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <Globe className="h-4 w-4" />
                    <span>{institution.domain}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Building2 className="h-4 w-4" />
                    <span className="capitalize">{institution.institution_type}</span>
                  </div>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedInstitution(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Status and Verification */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Status</label>
              <div className="mt-1">
                <Badge 
                  variant="outline" 
                  className={getStatusColor(institution.verification_status)}
                >
                  {institution.verification_status.charAt(0).toUpperCase() + institution.verification_status.slice(1)}
                </Badge>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Reputation Score</label>
              <div className={`text-lg font-bold mt-1 ${getReputationColor(institution.reputation_score)}`}>
                {institution.reputation_score}
              </div>
            </div>
          </div>

          <Separator />

          {/* Contact Information */}
          <div>
            <h3 className="font-medium mb-3">Contact Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{institution.contact_email}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{institution.country}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={institution.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline flex items-center space-x-1"
                >
                  <span>{institution.website}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <Separator />

          {/* Statistics */}
          <div>
            <h3 className="font-medium mb-3">Statistics</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-lg font-bold">{institution.total_certificates}</div>
                <div className="text-xs text-muted-foreground">Total Certificates</div>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-lg font-bold">{institution.verified_certificates}</div>
                <div className="text-xs text-muted-foreground">Verified</div>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-lg font-bold">
                  {institution.total_certificates > 0 
                    ? Math.round((institution.verified_certificates / institution.total_certificates) * 100)
                    : 0}%
                </div>
                <div className="text-xs text-muted-foreground">Success Rate</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Registration Date */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Member since {new Date(institution.created_at).toLocaleDateString()}</span>
            </div>
            {institution.is_verified && (
              <div className="flex items-center space-x-2 text-green-600">
                <Shield className="h-4 w-4" />
                <span>Verified Institution</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Institution Directory</h2>
          <p className="text-muted-foreground">Search and discover verified educational institutions</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="relative"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search by institution name, domain, or country..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4"
        />
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Country</label>
                <Select 
                  value={filters.country || 'all'} 
                  onValueChange={(value) => handleFilterChange('country', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Countries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Countries</SelectItem>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="Australia">Australia</SelectItem>
                    <SelectItem value="Germany">Germany</SelectItem>
                    <SelectItem value="France">France</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                    <SelectItem value="Singapore">Singapore</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <Select 
                  value={filters.verificationStatus || 'all'} 
                  onValueChange={(value) => handleFilterChange('verificationStatus', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Type</label>
                <Select 
                  value={filters.institutionType || 'all'} 
                  onValueChange={(value) => handleFilterChange('institutionType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="university">University</SelectItem>
                    <SelectItem value="college">College</SelectItem>
                    <SelectItem value="institute">Institute</SelectItem>
                    <SelectItem value="academy">Academy</SelectItem>
                    <SelectItem value="school">School</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Verification</label>
                <Select 
                  value={filters.verified !== undefined ? String(filters.verified) : 'all'} 
                  onValueChange={(value) => handleFilterChange('verified', value === 'all' ? undefined : value === 'true')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Institutions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Institutions</SelectItem>
                    <SelectItem value="true">Verified Only</SelectItem>
                    <SelectItem value="false">Unverified Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Results */}
      <div className="space-y-4">
        {error && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Results Summary */}
        {!isLoading && institutions.length > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Found {totalCount} institution{totalCount !== 1 ? 's' : ''}
              {searchTerm && ` matching "${searchTerm}"`}
            </p>
          </div>
        )}

        {/* Institution List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="h-12 w-12 bg-gray-200 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : institutions.length > 0 ? (
          <div className="space-y-4">
            {institutions.map((institution) => (
              <InstitutionCard key={institution.id} institution={institution} />
            ))}
          </div>
        ) : searchTerm || Object.keys(filters).length > 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No institutions found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search terms or filters
              </p>
              <Button variant="outline" onClick={clearFilters}>
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">Discover Institutions</h3>
              <p className="text-muted-foreground">
                Search for educational institutions or browse by filters
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Institution Detail Modal */}
      {selectedInstitution && (
        <InstitutionDetailModal institution={selectedInstitution} />
      )}
    </div>
  );
};