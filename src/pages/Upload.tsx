import { useState, useCallback } from 'react';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, Camera, Loader2, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AppLayout } from '@/components/AppLayout';

interface UploadProps {
  userRole?: 'student' | 'university' | 'employer' | 'admin';
}

export default function Upload({ userRole = 'student' }: UploadProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [verificationSteps, setVerificationSteps] = useState({
    upload: false,
    ocr: false,
    parsing: false,
    fraud: false,
    blockchain: false
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadComplete(false);
      setVerificationSteps({
        upload: false,
        ocr: false,
        parsing: false,
        fraud: false,
        blockchain: false
      });
    }
  };

  const simulateUploadProcess = useCallback(async () => {
    setIsUploading(true);
    setUploadProgress(0);

    const steps = ['upload', 'ocr', 'parsing', 'fraud', 'blockchain'] as const;
    
    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setVerificationSteps(prev => ({
        ...prev,
        [steps[i]]: true
      }));
      
      setUploadProgress((i + 1) * 20);
    }

    setIsUploading(false);
    setUploadComplete(true);
  }, []);

  return (
    <AppLayout userRole={userRole}>
      <div className="p-6 space-y-6">
        
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">
            {userRole === 'university' ? 'Issue Certificate' : 'Upload Certificate'}
          </h1>
          <p className="text-muted-foreground">
            {userRole === 'university' 
              ? 'Create and issue new academic certificates with blockchain verification'
              : 'Upload your academic certificate for instant verification and blockchain authentication'
            }
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          
          {/* Upload Section */}
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UploadIcon className="mr-2 h-5 w-5 text-primary" />
                Certificate Upload
              </CardTitle>
              <CardDescription>
                Supported formats: PDF, JPG, PNG (Max 10MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center transition-smooth hover:border-primary hover:bg-primary/5">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="certificate-upload"
                />
                <label htmlFor="certificate-upload" className="cursor-pointer">
                  <div className="space-y-4">
                    <div className="mx-auto h-12 w-12 rounded-full gradient-primary flex items-center justify-center">
                      <UploadIcon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-lg font-medium">
                        Click to upload certificate
                      </p>
                      <p className="text-sm text-muted-foreground">
                        or drag and drop your file here
                      </p>
                    </div>
                  </div>
                </label>
              </div>

              {/* Selected File */}
              {selectedFile && (
                <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                  <FileText className="h-8 w-8 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Badge variant="secondary">Ready</Badge>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button
                  onClick={simulateUploadProcess}
                  disabled={!selectedFile || isUploading}
                  className="flex-1 transition-bounce hover:shadow-medium"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Start Verification
                    </>
                  )}
                </Button>
                <Button variant="outline" size="icon">
                  <Camera className="h-4 w-4" />
                </Button>
              </div>

            </CardContent>
          </Card>

          {/* Verification Progress */}
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                Verification Process
              </CardTitle>
              <CardDescription>
                Real-time processing status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Overall Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-3" />
              </div>

              {/* Verification Steps */}
              <div className="space-y-4">
                {[
                  { key: 'upload', label: 'File Upload', desc: 'Secure file transfer' },
                  { key: 'ocr', label: 'OCR Processing', desc: 'Text extraction and recognition' },
                  { key: 'parsing', label: 'Data Parsing', desc: 'Information structure analysis' },
                  { key: 'fraud', label: 'Fraud Detection', desc: 'AI-powered authenticity check' },
                  { key: 'blockchain', label: 'Blockchain Verification', desc: 'Immutable record creation' }
                ].map((step) => (
                  <div key={step.key} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/30">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-smooth ${
                      verificationSteps[step.key as keyof typeof verificationSteps]
                        ? 'bg-success text-success-foreground'
                        : isUploading && uploadProgress >= (['upload', 'ocr', 'parsing', 'fraud', 'blockchain'].indexOf(step.key) + 1) * 20
                        ? 'bg-warning text-warning-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {verificationSteps[step.key as keyof typeof verificationSteps] ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : isUploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-current" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{step.label}</p>
                      <p className="text-xs text-muted-foreground">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Success Message */}
              {uploadComplete && (
                <Alert className="border-success bg-success/10">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <AlertDescription className="text-success">
                    Certificate verified successfully! Blockchain hash: 0x3f7a...b2c8
                  </AlertDescription>
                </Alert>
              )}

            </CardContent>
          </Card>

        </div>

        {/* Security Features */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5 text-primary" />
              Security & Privacy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-success" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">End-to-End Encryption</h4>
                  <p className="text-xs text-muted-foreground">All files are encrypted during transfer and storage</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">Blockchain Immutable</h4>
                  <p className="text-xs text-muted-foreground">Verification records stored permanently on blockchain</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-warning/20 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4 text-warning" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">GDPR Compliant</h4>
                  <p className="text-xs text-muted-foreground">Personal data handled according to privacy regulations</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}