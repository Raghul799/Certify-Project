import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Eye,
  FileText,
  Building,
  Calendar,
  Activity
} from 'lucide-react';
import { 
  FraudAnalysisResult, 
  FraudIndicator, 
  AuthenticityMarker 
} from '../lib/fraudDetectionService';
import { useFraudDetection } from '../hooks/useFraudDetection';
import { ExtractedCertificateData } from '../types/certificate';

interface FraudDetectionComponentProps {
  data?: ExtractedCertificateData;
  rawText?: string;
  imageData?: string;
  onAnalysisComplete?: (result: FraudAnalysisResult) => void;
  autoAnalyze?: boolean;
}

const getRiskBadgeVariant = (riskLevel: string) => {
  switch (riskLevel) {
    case 'very-low':
      return 'default';
    case 'low':
      return 'secondary';
    case 'medium':
      return 'outline';
    case 'high':
      return 'destructive';
    case 'very-high':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getRiskColor = (riskLevel: string) => {
  switch (riskLevel) {
    case 'very-low':
      return 'text-green-600';
    case 'low':
      return 'text-blue-600';
    case 'medium':
      return 'text-yellow-600';
    case 'high':
      return 'text-orange-600';
    case 'very-high':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};

const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'low':
      return <Eye className="h-4 w-4 text-blue-500" />;
    case 'medium':
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    case 'high':
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    case 'critical':
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return <Eye className="h-4 w-4" />;
  }
};

const IndicatorCard: React.FC<{ indicator: FraudIndicator }> = ({ indicator }) => (
  <Card className="mb-3">
    <CardContent className="p-4">
      <div className="flex items-start space-x-3">
        {getSeverityIcon(indicator.severity)}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-sm">{indicator.description}</h4>
            <Badge variant="outline" className="text-xs">
              {Math.round(indicator.confidence * 100)}% confident
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-2">{indicator.details}</p>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {indicator.type}
            </Badge>
            <Badge variant={indicator.severity === 'critical' ? 'destructive' : 'outline'} className="text-xs">
              {indicator.severity}
            </Badge>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
);

const AuthenticityMarkerCard: React.FC<{ marker: AuthenticityMarker }> = ({ marker }) => (
  <div className="flex items-center justify-between p-3 border rounded-lg">
    <div className="flex items-center space-x-2">
      {marker.present ? (
        <CheckCircle className="h-4 w-4 text-green-500" />
      ) : (
        <XCircle className="h-4 w-4 text-red-500" />
      )}
      <span className="text-sm font-medium">{marker.description}</span>
    </div>
    <div className="flex items-center space-x-2">
      <Badge variant="outline" className="text-xs">
        {Math.round(marker.confidence * 100)}%
      </Badge>
      <Badge variant="secondary" className="text-xs">
        {marker.type}
      </Badge>
    </div>
  </div>
);

export const FraudDetectionComponent: React.FC<FraudDetectionComponentProps> = ({
  data,
  rawText,
  imageData,
  onAnalysisComplete,
  autoAnalyze = false
}) => {
  const { isAnalyzing, result, error, analyzeCertificate, reset } = useFraudDetection();

  React.useEffect(() => {
    if (autoAnalyze && data && rawText && !isAnalyzing && !result) {
      handleAnalyze();
    }
  }, [autoAnalyze, data, rawText]);

  const handleAnalyze = async () => {
    if (!data || !rawText) {
      return;
    }

    try {
      const analysisResult = await analyzeCertificate(data, rawText, imageData);
      onAnalysisComplete?.(analysisResult);
    } catch (err) {
      console.error('Fraud analysis failed:', err);
    }
  };

  const handleReset = () => {
    reset();
  };

  if (!data || !rawText) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No certificate data available for fraud analysis</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analysis Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Fraud Detection Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Analyze certificate for authenticity markers and fraud indicators
            </p>
            <div className="flex space-x-2">
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="flex items-center space-x-2"
              >
                {isAnalyzing ? (
                  <>
                    <Activity className="h-4 w-4 animate-pulse" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    <span>Analyze Certificate</span>
                  </>
                )}
              </Button>
              {result && (
                <Button variant="outline" onClick={handleReset}>
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Analysis failed: {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Analysis Results */}
      {result && (
        <div className="space-y-6">
          {/* Overall Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Analysis Results</span>
                <Badge variant={getRiskBadgeVariant(result.riskLevel)} className="text-lg px-3 py-1">
                  {result.riskLevel.toUpperCase()}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Authenticity Score</span>
                    <span className={`text-2xl font-bold ${getRiskColor(result.riskLevel)}`}>
                      {Math.round(result.overallScore)}%
                    </span>
                  </div>
                  <Progress value={result.overallScore} className="h-2" />
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {result.indicators.length}
                    </div>
                    <div className="text-xs text-muted-foreground">Fraud Indicators</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {result.authenticityMarkers.filter(m => m.present).length}
                    </div>
                    <div className="text-xs text-muted-foreground">Auth Markers</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {result.processingTime}ms
                    </div>
                    <div className="text-xs text-muted-foreground">Processing Time</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">
                      {result.recommendations.length}
                    </div>
                    <div className="text-xs text-muted-foreground">Recommendations</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Analysis */}
          <Tabs defaultValue="indicators" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="indicators">
                Fraud Indicators ({result.indicators.length})
              </TabsTrigger>
              <TabsTrigger value="markers">
                Auth Markers ({result.authenticityMarkers.length})
              </TabsTrigger>
              <TabsTrigger value="recommendations">
                Recommendations ({result.recommendations.length})
              </TabsTrigger>
              <TabsTrigger value="metadata">
                Metadata
              </TabsTrigger>
            </TabsList>

            <TabsContent value="indicators">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    <span>Fraud Indicators</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {result.indicators.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                      <p>No fraud indicators detected</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {result.indicators.map((indicator, index) => (
                        <IndicatorCard key={index} indicator={indicator} />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="markers">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Authenticity Markers</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {result.authenticityMarkers.map((marker, index) => (
                      <AuthenticityMarkerCard key={index} marker={marker} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="recommendations">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                    <span>Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {result.recommendations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No specific recommendations available</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {result.recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                          <p className="text-sm">{recommendation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="metadata">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Analysis Metadata</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Analysis Time:</span>
                      </div>
                      <p className="text-sm text-muted-foreground ml-6">
                        {new Date(result.analysisTimestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Activity className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Processing Duration:</span>
                      </div>
                      <p className="text-sm text-muted-foreground ml-6">
                        {result.processingTime}ms
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Risk Assessment:</span>
                      </div>
                      <p className="text-sm text-muted-foreground ml-6">
                        {result.riskLevel} ({Math.round(result.overallScore)}% authentic)
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Analysis Version:</span>
                      </div>
                      <p className="text-sm text-muted-foreground ml-6">
                        v1.0.0
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
};