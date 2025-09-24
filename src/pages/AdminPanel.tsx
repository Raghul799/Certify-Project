import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart3, Users, Shield, AlertTriangle, TrendingUp, Building, FileText, Settings, LogOut, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export default function AdminPanel() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  
  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error('Error signing out: ' + error.message);
    } else {
      toast.success('Signed out successfully');
      navigate('/');
    }
  };

  const systemStats = [
    { title: 'Total Users', value: '15,647', change: '+543', icon: Users, trend: 'up' },
    { title: 'Verifications Today', value: '1,247', change: '+89', icon: Shield, trend: 'up' },
    { title: 'Fraud Cases', value: '23', change: '-5', icon: AlertTriangle, trend: 'down' },
    { title: 'Active Institutions', value: '89', change: '+7', icon: Building, trend: 'up' }
  ];

  const fraudAlerts = [
    {
      id: 1,
      type: 'Document Tampering',
      institution: 'University of Phoenix',
      confidence: 95,
      timestamp: '2 hours ago',
      status: 'investigating'
    },
    {
      id: 2,
      type: 'Suspicious Pattern',
      institution: 'State University',
      confidence: 78,
      timestamp: '5 hours ago',
      status: 'resolved'
    },
    {
      id: 3,
      type: 'Duplicate Certificate',
      institution: 'Tech Institute',
      confidence: 89,
      timestamp: '1 day ago',
      status: 'flagged'
    }
  ];

  const institutionStats = [
    { name: 'MIT', verifications: 2847, fraud: 0.1, uptime: 99.9 },
    { name: 'Harvard', verifications: 2134, fraud: 0.2, uptime: 99.8 },
    { name: 'Stanford', verifications: 1923, fraud: 0.0, uptime: 100 },
    { name: 'Yale', verifications: 1456, fraud: 0.3, uptime: 99.7 }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <div className="border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Admin Panel</h1>
                <p className="text-sm text-muted-foreground">Certify System Administration</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <User className="h-4 w-4" />
                <span>{profile?.name || user?.email || 'Admin'}</span>
              </div>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">System Administration</h1>
            <p className="text-muted-foreground">
              Monitor platform operations, security, and performance
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" className="transition-smooth hover:shadow-soft">
              <FileText className="mr-2 h-4 w-4" />
              Export Report
            </Button>
            <Button className="transition-bounce hover:shadow-medium">
              <Settings className="mr-2 h-4 w-4" />
              System Settings
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {systemStats.map((stat, index) => (
            <Card key={index} className="shadow-soft transition-smooth hover:shadow-medium">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className={`h-3 w-3 ${stat.trend === 'up' ? 'text-success' : 'text-destructive'}`} />
                      <span className={`text-xs font-medium ${stat.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                        {stat.change} today
                      </span>
                    </div>
                  </div>
                  <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center">
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Dashboard */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="institutions">Institutions</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              
              {/* System Performance */}
              <Card className="shadow-medium">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="mr-2 h-5 w-5 text-primary" />
                    System Performance
                  </CardTitle>
                  <CardDescription>Real-time platform metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Server Uptime</span>
                        <span className="text-success font-medium">99.97%</span>
                      </div>
                      <Progress value={99.97} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>API Response Time</span>
                        <span className="text-primary font-medium">234ms</span>
                      </div>
                      <Progress value={85} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Blockchain Sync</span>
                        <span className="text-success font-medium">100%</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Storage Usage</span>
                        <span className="text-warning font-medium">67%</span>
                      </div>
                      <Progress value={67} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="shadow-medium">
                <CardHeader>
                  <CardTitle>Recent System Events</CardTitle>
                  <CardDescription>Latest platform activities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { event: 'New institution registered', time: '5 min ago', type: 'info' },
                    { event: 'Fraud detection model updated', time: '1 hour ago', type: 'success' },
                    { event: 'High traffic detected', time: '2 hours ago', type: 'warning' },
                    { event: 'Blockchain sync completed', time: '3 hours ago', type: 'success' },
                    { event: 'Security scan completed', time: '6 hours ago', type: 'info' }
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center space-x-3">
                        <div className={`h-2 w-2 rounded-full ${
                          activity.type === 'success' ? 'bg-success' :
                          activity.type === 'warning' ? 'bg-warning' :
                          'bg-primary'
                        }`} />
                        <span className="text-sm">{activity.event}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{activity.time}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            
            {/* Fraud Alerts */}
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <AlertTriangle className="mr-2 h-5 w-5 text-destructive" />
                    Fraud Detection Alerts
                  </div>
                  <Badge className="status-rejected">3 Active</Badge>
                </CardTitle>
                <CardDescription>Recent fraud detection notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {fraudAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium">{alert.type}</h4>
                        <Badge 
                          className={
                            alert.status === 'investigating' ? 'status-pending' :
                            alert.status === 'resolved' ? 'status-verified' :
                            'status-rejected'
                          }
                        >
                          {alert.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.institution}</p>
                      <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-sm font-medium">{alert.confidence}% confidence</div>
                      <Button variant="outline" size="sm">
                        Investigate
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Security Metrics */}
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="shadow-soft">
                <CardContent className="p-6 text-center">
                  <Shield className="h-8 w-8 text-success mx-auto mb-2" />
                  <p className="text-2xl font-bold">99.97%</p>
                  <p className="text-sm text-muted-foreground">Detection Accuracy</p>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="h-8 w-8 text-warning mx-auto mb-2" />
                  <p className="text-2xl font-bold">0.03%</p>
                  <p className="text-sm text-muted-foreground">False Positive Rate</p>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold">1.2s</p>
                  <p className="text-sm text-muted-foreground">Avg Detection Time</p>
                </CardContent>
              </Card>
            </div>

          </TabsContent>

          {/* Institutions Tab */}
          <TabsContent value="institutions" className="space-y-6">
            
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building className="mr-2 h-5 w-5 text-primary" />
                  Institution Performance
                </CardTitle>
                <CardDescription>Verification statistics by institution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {institutionStats.map((institution, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                      <div className="space-y-1">
                        <h4 className="font-medium">{institution.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {institution.verifications.toLocaleString()} verifications
                        </p>
                      </div>
                      <div className="flex space-x-6 text-sm">
                        <div className="text-center">
                          <p className="font-medium text-destructive">{institution.fraud}%</p>
                          <p className="text-xs text-muted-foreground">Fraud Rate</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-success">{institution.uptime}%</p>
                          <p className="text-xs text-muted-foreground">Uptime</p>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            
            <div className="grid gap-6 md:grid-cols-2">
              
              <Card className="shadow-medium">
                <CardHeader>
                  <CardTitle>Verification Trends</CardTitle>
                  <CardDescription>Monthly verification volume</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p>Chart visualization would be integrated here</p>
                      <p className="text-xs">Using recharts or similar library</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-medium">
                <CardHeader>
                  <CardTitle>User Growth</CardTitle>
                  <CardDescription>Platform adoption metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <TrendingUp className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p>Growth chart would be displayed here</p>
                      <p className="text-xs">Real-time user registration data</p>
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
}