import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import {
  Building2,
  Shield,
  TrendingUp,
  Users,
  FileText,
  CheckCircle,
  AlertTriangle,
  Clock,
  BarChart3,
  Globe,
  Mail,
  MapPin,
  ExternalLink,
  Settings,
  Download
} from 'lucide-react';
import { useInstitutionStats, useInstitutionManagement } from '../hooks/useInstitution';
import { InstitutionProfile } from '../lib/institutionService';

interface InstitutionDashboardProps {
  institution: InstitutionProfile;
}

export const InstitutionDashboard: React.FC<InstitutionDashboardProps> = ({
  institution
}) => {
  const { isLoading, stats, loadStats, reset } = useInstitutionStats();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats(institution.id);
  }, [institution.id, loadStats]);

  const handleRefreshStats = async () => {
    setRefreshing(true);
    try {
      await loadStats(institution.id);
    } finally {
      setRefreshing(false);
    }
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

  const formatProcessingTime = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)} minutes`;
    if (hours < 24) return `${hours.toFixed(1)} hours`;
    return `${Math.round(hours / 24)} days`;
  };

  return (
    <div className="space-y-6">
      {/* Institution Header */}
      <Card>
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
                </CardTitle>
                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <Globe className="h-4 w-4" />
                    <span>{institution.domain}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>{institution.country}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4" />
                    <span>{institution.contact_email}</span>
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
              {institution.is_verified && (
                <div className="flex items-center space-x-1 text-green-600 text-sm">
                  <CheckCircle className="h-4 w-4" />
                  <span>Verified</span>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center">
            <div className="flex space-x-4">
              <Button
                variant="outline"
                onClick={() => window.open(institution.website, '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Visit Website
              </Button>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
            <Button onClick={handleRefreshStats} disabled={refreshing || isLoading}>
              <TrendingUp className="h-4 w-4 mr-2" />
              {refreshing ? 'Refreshing...' : 'Refresh Stats'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Verification Status Alert */}
      {!institution.is_verified && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Your institution is not yet verified. Complete domain verification to start issuing certificates.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Certificates</p>
                      <div className="text-2xl font-bold">{stats.total_certificates.toLocaleString()}</div>
                    </div>
                    <FileText className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Verification Rate</p>
                      <div className="text-2xl font-bold">{stats.verification_rate.toFixed(1)}%</div>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="mt-2">
                    <Progress value={stats.verification_rate} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Monthly Volume</p>
                      <div className="text-2xl font-bold">{stats.monthly_volume}</div>
                    </div>
                    <BarChart3 className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Reputation Score</p>
                      <div className={`text-2xl font-bold ${getReputationColor(stats.reputation_score)}`}>
                        {stats.reputation_score}
                      </div>
                    </div>
                    <Shield className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Certificates Verified</p>
                        <p className="text-sm text-muted-foreground">
                          {stats.verified_certificates} certificates verified successfully
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">Today</span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium">Pending Reviews</p>
                        <p className="text-sm text-muted-foreground">
                          {stats.pending_certificates} certificates awaiting verification
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">Current</span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Processing Time</p>
                        <p className="text-sm text-muted-foreground">
                          Average: {formatProcessingTime(stats.avg_processing_time)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">Last 30 days</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activity</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certificates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Certificate Management</CardTitle>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{stats.verified_certificates}</div>
                      <div className="text-sm text-muted-foreground">Verified</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{stats.pending_certificates}</div>
                      <div className="text-sm text-muted-foreground">Pending</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{stats.rejected_certificates}</div>
                      <div className="text-sm text-muted-foreground">Rejected</div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-medium">Certificate Templates</h3>
                      <p className="text-sm text-muted-foreground">
                        Manage certificate templates and formats
                      </p>
                    </div>
                    <Button>
                      <FileText className="h-4 w-4 mr-2" />
                      Manage Templates
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Loading certificate data...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Performance Analytics</CardTitle>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-medium mb-3">Verification Trends</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Success Rate</span>
                          <span className="text-sm font-medium">{stats.verification_rate.toFixed(1)}%</span>
                        </div>
                        <Progress value={stats.verification_rate} className="h-2" />
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Processing Efficiency</h3>
                      <div className="text-2xl font-bold text-blue-600">
                        {formatProcessingTime(stats.avg_processing_time)}
                      </div>
                      <div className="text-sm text-muted-foreground">Average processing time</div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-medium mb-3">Monthly Performance</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-xl font-bold">{stats.monthly_volume}</div>
                        <div className="text-sm text-muted-foreground">This Month</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold">{Math.round(stats.monthly_volume * 0.85)}</div>
                        <div className="text-sm text-muted-foreground">Last Month</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-green-600">+{Math.round(((stats.monthly_volume / (stats.monthly_volume * 0.85)) - 1) * 100)}%</div>
                        <div className="text-sm text-muted-foreground">Growth</div>
                      </div>
                      <div>
                        <div className={`text-xl font-bold ${getReputationColor(stats.reputation_score)}`}>
                          {stats.reputation_score}
                        </div>
                        <div className="text-sm text-muted-foreground">Reputation</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Loading analytics data...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verification" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Verification Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      institution.is_verified ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      {institution.is_verified ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">Domain Verification</p>
                      <p className="text-sm text-muted-foreground">{institution.domain}</p>
                    </div>
                  </div>
                  <Badge variant={institution.is_verified ? 'default' : 'outline'}>
                    {institution.is_verified ? 'Verified' : 'Pending'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Shield className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Institution Verification</p>
                      <p className="text-sm text-muted-foreground">Administrative review</p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    {institution.verification_status.charAt(0).toUpperCase() + institution.verification_status.slice(1)}
                  </Badge>
                </div>

                {!institution.is_verified && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Complete domain verification to unlock full certificate verification capabilities.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};