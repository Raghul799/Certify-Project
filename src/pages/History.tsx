import { useState } from 'react';
import { Search, Filter, Download, Eye, Shield, Calendar, FileText, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/components/AppLayout';

interface HistoryProps {
  userRole?: 'student' | 'university' | 'employer' | 'admin';
}

export default function History({ userRole = 'student' }: HistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const verificationHistory = [
    {
      id: 1,
      certificate: 'BSc Computer Science',
      institution: 'Massachusetts Institute of Technology',
      student: 'Alex Chen',
      uploadDate: '2024-01-15',
      status: 'verified',
      confidence: 98,
      blockchainHash: '0x3f7a2b8c9d1e...',
      processingTime: '2.3s',
      fileType: 'PDF'
    },
    {
      id: 2,
      certificate: 'MBA Business Administration',
      institution: 'Harvard Business School',
      student: 'Sarah Johnson',
      uploadDate: '2024-01-14',
      status: 'pending',
      confidence: null,
      blockchainHash: null,
      processingTime: null,
      fileType: 'PDF'
    },
    {
      id: 3,
      certificate: 'PhD Engineering',
      institution: 'Stanford University',
      student: 'Michael Brown',
      uploadDate: '2024-01-13',
      status: 'verified',
      confidence: 95,
      blockchainHash: '0x8c2e5f1a3b7d...',
      processingTime: '3.1s',
      fileType: 'JPG'
    },
    {
      id: 4,
      certificate: 'MS Data Science',
      institution: 'University of California',
      student: 'Emily Davis',
      uploadDate: '2024-01-12',
      status: 'flagged',
      confidence: 45,
      blockchainHash: null,
      processingTime: '1.8s',
      fileType: 'PDF'
    },
    {
      id: 5,
      certificate: 'BA Economics',
      institution: 'Yale University',
      student: 'David Wilson',
      uploadDate: '2024-01-11',
      status: 'verified',
      confidence: 97,
      blockchainHash: '0x5b9c1f7e2a8d...',
      processingTime: '2.7s',
      fileType: 'PNG'
    }
  ];

  const filteredHistory = verificationHistory.filter(item => {
    const matchesSearch = item.certificate.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.institution.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.student.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-warning" />;
      case 'flagged':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="status-verified">Verified</Badge>;
      case 'pending':
        return <Badge className="status-pending">Pending</Badge>;
      case 'flagged':
        return <Badge className="status-rejected">Flagged</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <AppLayout userRole={userRole}>
      <div className="p-6 space-y-6">
        
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Verification History</h1>
          <p className="text-muted-foreground">
            {userRole === 'student' && 'Track all your certificate verification requests'}
            {userRole === 'university' && 'Monitor certificates issued by your institution'}
            {userRole === 'employer' && 'Review candidate verification history'}
            {userRole === 'admin' && 'System-wide verification activity'}
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <div>
                  <p className="text-2xl font-bold">68</p>
                  <p className="text-xs text-muted-foreground">Verified</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-warning" />
                <div>
                  <p className="text-2xl font-bold">5</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <div>
                  <p className="text-2xl font-bold">2</p>
                  <p className="text-xs text-muted-foreground">Flagged</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-2xl font-bold">96.3%</p>
                  <p className="text-xs text-muted-foreground">Success Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5 text-primary" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by certificate, institution, or student..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 transition-smooth hover:shadow-soft"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48 transition-smooth hover:shadow-soft">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="transition-smooth hover:shadow-soft">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5 text-primary" />
              Verification Records
            </CardTitle>
            <CardDescription>
              Showing {filteredHistory.length} of {verificationHistory.length} records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Certificate</TableHead>
                    <TableHead>Institution</TableHead>
                    {userRole !== 'student' && <TableHead>Student</TableHead>}
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory.map((item) => (
                    <TableRow key={item.id} className="transition-smooth hover:bg-muted/50">
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-medium">{item.certificate}</p>
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                            <Badge variant="outline" className="px-1 py-0 text-xs">
                              {item.fileType}
                            </Badge>
                            {item.processingTime && (
                              <span>{item.processingTime}</span>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {item.institution}
                      </TableCell>
                      {userRole !== 'student' && (
                        <TableCell className="text-sm">
                          {item.student}
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span>{item.uploadDate}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(item.status)}
                          {getStatusBadge(item.status)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.confidence ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-12 bg-muted rounded-full h-2">
                              <div 
                                className="h-2 rounded-full bg-success" 
                                style={{ width: `${item.confidence}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{item.confidence}%</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Processing...</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" className="transition-smooth hover:shadow-soft">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="transition-smooth hover:shadow-soft">
                            <Download className="h-4 w-4" />
                          </Button>
                          {item.blockchainHash && (
                            <Button variant="ghost" size="sm" className="transition-smooth hover:shadow-soft">
                              <Shield className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}