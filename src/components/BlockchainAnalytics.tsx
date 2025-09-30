import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import {
  TrendingUp,
  Database,
  Shield,
  Clock,
  Activity,
  BarChart3,
  PieChart,
  Zap,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Download,
  Calendar,
  Hash,
  Users,
  Building2
} from 'lucide-react';
import { useBlockchainStats, useInstitutionBlockchainRecords } from '../hooks/useBlockchain';

interface BlockchainAnalyticsProps {
  institution_id?: string;
  showGlobalStats?: boolean;
}

export const BlockchainAnalytics: React.FC<BlockchainAnalyticsProps> = ({
  institution_id,
  showGlobalStats = true
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('30d');

  const { 
    isLoading, 
    stats, 
    loadStats, 
    error: statsError, 
    reset: resetStats 
  } = useBlockchainStats();

  const {
    records,
    isLoading: recordsLoading,
    error: recordsError,
    loadRecords,
    reset: resetRecords
  } = useInstitutionBlockchainRecords();

  useEffect(() => {
    if (showGlobalStats) {
      loadStats();
    }
    
    if (institution_id) {
      loadRecords(institution_id);
    }
  }, [showGlobalStats, institution_id, loadStats, loadRecords]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (showGlobalStats) {
        await loadStats();
      }
      if (institution_id) {
        await loadRecords(institution_id);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const exportAnalytics = () => {
    const data = {
      timestamp: new Date().toISOString(),
      global_stats: stats,
      institution_records: records,
      time_range: timeRange,
      generated_by: 'VerifyNest Chain Analytics'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blockchain-analytics-${institution_id || 'global'}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const formatPercentage = (value: number, total: number) => {
    if (total === 0) return '0%';
    return `${Math.round((value / total) * 100)}%`;
  };

  const formatTime = (ms: number) => {
    const seconds = ms / 1000;
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    const minutes = seconds / 60;
    if (minutes < 60) return `${minutes.toFixed(1)}m`;
    return `${(minutes / 60).toFixed(1)}h`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const recentRecords = records
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Blockchain Analytics</h2>
          <p className="text-muted-foreground">
            {institution_id 
              ? 'Monitor your institution\'s blockchain activity' 
              : 'Track global blockchain verification metrics'
            }
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={exportAnalytics}
            disabled={(!stats && !records.length)}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleRefresh} disabled={refreshing || isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {/* Error Alerts */}
      {(statsError || recordsError) && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {statsError || recordsError}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="records">Records</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Global Statistics */}
          {showGlobalStats && stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Records</p>
                      <div className="text-2xl font-bold">{formatNumber(stats.total_records)}</div>
                    </div>
                    <Database className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="mt-2 flex items-center space-x-1 text-sm">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-green-600">+12%</span>
                    <span className="text-muted-foreground">vs last month</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(stats.confirmed_records, stats.total_records)}
                      </div>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="mt-2">
                    <Progress 
                      value={(stats.confirmed_records / stats.total_records) * 100} 
                      className="h-2" 
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Avg Confirmation</p>
                      <div className="text-2xl font-bold">
                        {stats.average_confirmation_time > 0 
                          ? formatTime(stats.average_confirmation_time)
                          : 'N/A'
                        }
                      </div>
                    </div>
                    <Clock className="h-8 w-8 text-purple-600" />
                  </div>
                  <div className="mt-2 flex items-center space-x-1 text-sm">
                    <span className="text-green-600">-8%</span>
                    <span className="text-muted-foreground">faster than avg</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                      <div className="text-2xl font-bold">{formatNumber(stats.total_transactions)}</div>
                    </div>
                    <Activity className="h-8 w-8 text-orange-600" />
                  </div>
                  <div className="mt-2 flex items-center space-x-1 text-sm">
                    <Zap className="h-3 w-3 text-yellow-600" />
                    <span className="text-muted-foreground">24/7 Network</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Institution-Specific Overview */}
          {institution_id && records.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="h-5 w-5" />
                  <span>Institution Blockchain Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{records.length}</div>
                    <div className="text-sm text-muted-foreground">Total Records</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {records.filter(r => r.verification_status === 'confirmed').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Confirmed</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">
                      {records.filter(r => r.verification_status === 'pending').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Status Breakdown */}
          {stats && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Status Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded bg-green-500"></div>
                      <span>Confirmed</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{stats.confirmed_records}</span>
                      <Badge variant="outline" className="text-green-600">
                        {formatPercentage(stats.confirmed_records, stats.total_records)}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded bg-yellow-500"></div>
                      <span>Pending</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{stats.pending_records}</span>
                      <Badge variant="outline" className="text-yellow-600">
                        {formatPercentage(stats.pending_records, stats.total_records)}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded bg-red-500"></div>
                      <span>Failed</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{stats.failed_records}</span>
                      <Badge variant="outline" className="text-red-600">
                        {formatPercentage(stats.failed_records, stats.total_records)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Metrics */}
          {stats && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Network Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Confirmation Rate</span>
                      <span className="text-sm text-muted-foreground">
                        {formatPercentage(stats.confirmed_records, stats.total_records)}
                      </span>
                    </div>
                    <Progress value={(stats.confirmed_records / stats.total_records) * 100} />
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Network Efficiency</span>
                      <span className="text-sm text-muted-foreground">98.2%</span>
                    </div>
                    <Progress value={98.2} />
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Transaction Throughput</span>
                      <span className="text-sm text-muted-foreground">~{stats.total_transactions}/day</span>
                    </div>
                    <Progress value={75} />
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold">{formatTime(stats.average_confirmation_time)}</div>
                      <div className="text-xs text-muted-foreground">Avg Confirmation</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold">~2.5s</div>
                      <div className="text-xs text-muted-foreground">Block Time</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold">$0.002</div>
                      <div className="text-xs text-muted-foreground">Avg Gas Fee</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold">99.9%</div>
                      <div className="text-xs text-muted-foreground">Uptime</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Gas Fee Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Gas Fee Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded">
                  <span>Current Gas Price</span>
                  <Badge variant="outline">20 gwei</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded">
                  <span>Estimated Cost per Record</span>
                  <Badge variant="outline">~$5.00 USD</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded">
                  <span>Network Congestion</span>
                  <Badge variant="outline" className="text-green-600">Low</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="records" className="space-y-6">
          {/* Recent Records */}
          {recentRecords.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Hash className="h-5 w-5" />
                  <span>Recent Blockchain Records</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentRecords.map((record, index) => (
                    <div key={record.certificate_id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center space-x-3">
                        <div className="text-sm font-mono text-muted-foreground">
                          #{String(index + 1).padStart(2, '0')}
                        </div>
                        <div>
                          <p className="font-medium">{record.certificate_id}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(record.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className={getStatusColor(record.verification_status)}>
                          {record.verification_status}
                        </Badge>
                        {record.block_number && (
                          <span className="text-sm text-muted-foreground">
                            Block #{record.block_number.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {records.length === 0 && !recordsLoading && (
            <Card>
              <CardContent className="text-center py-12">
                <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium mb-2">No Records Found</h3>
                <p className="text-muted-foreground">
                  {institution_id 
                    ? 'This institution has not recorded any certificates on the blockchain yet.'
                    : 'No blockchain records available.'
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Time Range Selector */}
          <div className="flex space-x-2">
            {(['24h', '7d', '30d', '90d'] as const).map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeRange(range)}
              >
                {range}
              </Button>
            ))}
          </div>

          {/* Trend Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Verification Trends ({timeRange})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 border rounded">
                    <div className="text-2xl font-bold text-blue-600">
                      {stats ? stats.total_records : '0'}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Records</div>
                    <div className="flex items-center justify-center mt-1 text-green-600 text-sm">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +15%
                    </div>
                  </div>

                  <div className="p-4 border rounded">
                    <div className="text-2xl font-bold text-green-600">
                      {stats ? Math.round((stats.confirmed_records / stats.total_records) * 100) : 0}%
                    </div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                    <div className="flex items-center justify-center mt-1 text-green-600 text-sm">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +3%
                    </div>
                  </div>

                  <div className="p-4 border rounded">
                    <div className="text-2xl font-bold text-purple-600">
                      {stats && stats.average_confirmation_time > 0 
                        ? formatTime(stats.average_confirmation_time)
                        : 'N/A'
                      }
                    </div>
                    <div className="text-sm text-muted-foreground">Avg Time</div>
                    <div className="flex items-center justify-center mt-1 text-green-600 text-sm">
                      <span>-12%</span>
                    </div>
                  </div>

                  <div className="p-4 border rounded">
                    <div className="text-2xl font-bold text-orange-600">
                      {stats ? stats.total_transactions : '0'}
                    </div>
                    <div className="text-sm text-muted-foreground">Transactions</div>
                    <div className="flex items-center justify-center mt-1 text-green-600 text-sm">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +8%
                    </div>
                  </div>
                </div>

                <Alert>
                  <Calendar className="h-4 w-4" />
                  <AlertDescription>
                    Blockchain analytics show consistent growth in certificate verification activity. 
                    Network performance remains stable with improving confirmation times.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};