// Simple test component to demonstrate certificate upload functionality

import React from 'react';
import { useCertificateUpload, useCertificates, useCertificateStats } from '@/hooks/useCertificates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, CheckCircle, Clock, FileText, BarChart3 } from 'lucide-react';

export default function CertificateTestPage() {
  const { certificates, loading: certLoading } = useCertificates();
  const { stats, loading: statsLoading } = useCertificateStats();
  const { uploading, progress, uploadCertificate, resetUpload } = useCertificateUpload();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const result = await uploadCertificate(file, {
      institution_name: 'Test University',
      student_name: 'Test Student',
      course_name: 'Computer Science'
    });

    if (result) {
      console.log('Upload successful:', result);
      // Refresh the certificates list
      window.location.reload();
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Certificate System Test</h1>
          <p className="text-muted-foreground">Testing the certificate storage implementation</p>
        </div>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload Certificate
          </CardTitle>
          <CardDescription>
            Test the certificate upload and processing workflow
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!uploading ? (
            <div className="space-y-4">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-primary file:text-primary-foreground
                  hover:file:bg-primary/90"
              />
              <p className="text-sm text-muted-foreground">
                Select a certificate file (PDF or image) to test the upload process.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{progress?.message}</span>
                  <span>{progress?.progress}%</span>
                </div>
                <Progress value={progress?.progress || 0} className="h-2" />
              </div>
              
              {progress?.error && (
                <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                  {progress.error}
                </div>
              )}

              <Button 
                variant="outline" 
                size="sm"
                onClick={resetUpload}
                disabled={uploading}
              >
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      {!statsLoading && stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Certificates</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-success">{stats.by_status.verified}</p>
                <p className="text-sm text-muted-foreground">Verified</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-warning">{stats.by_status.processing}</p>
                <p className="text-sm text-muted-foreground">Processing</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-muted-foreground">{stats.recent_uploads}</p>
                <p className="text-sm text-muted-foreground">Recent</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Certificates List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Your Certificates ({certificates.length})
          </CardTitle>
          <CardDescription>
            All certificates in the mock database
          </CardDescription>
        </CardHeader>
        <CardContent>
          {certLoading ? (
            <p className="text-muted-foreground">Loading certificates...</p>
          ) : certificates.length === 0 ? (
            <p className="text-muted-foreground">No certificates found. Upload one to get started!</p>
          ) : (
            <div className="space-y-3">
              {certificates.map((cert) => (
                <div key={cert.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {cert.certificate_title || cert.original_filename}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {cert.institution_name} • {cert.student_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Uploaded: {new Date(cert.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      className={
                        cert.status === 'verified' 
                          ? 'bg-success text-success-foreground' 
                          : cert.status === 'processing'
                          ? 'bg-warning text-warning-foreground'
                          : 'bg-muted text-muted-foreground'
                      }
                    >
                      {cert.status === 'verified' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {cert.status === 'processing' && <Clock className="w-3 h-3 mr-1" />}
                      {cert.status}
                    </Badge>
                    
                    {cert.latest_verification && (
                      <Badge variant="outline">
                        {Math.round((cert.latest_verification.confidence_score || 0) * 100)}% confidence
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}