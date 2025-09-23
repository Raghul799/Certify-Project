import { useState } from 'react';
import { Upload, Shield, Clock, CheckCircle, AlertTriangle, BarChart3, FileText, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AppLayout } from '@/components/AppLayout';
import heroImage from '@/assets/hero-certificate.jpg';

interface DashboardProps {
  userRole?: 'student' | 'university' | 'employer' | 'admin';
}

export default function Dashboard({ userRole = 'student' }: DashboardProps) {
  const navigate = useNavigate();
  const [userName] = useState('Alex Chen');

  const stats = {
    student: [
      { title: 'Certificates Uploaded', value: '8', icon: Upload, trend: '+2 this month' },
      { title: 'Verified', value: '6', icon: CheckCircle, trend: '75% success rate' },
      { title: 'Pending', value: '2', icon: Clock, trend: 'Avg. 24h processing' },
      { title: 'Blockchain Secured', value: '6', icon: Shield, trend: '100% tamper-proof' }
    ],
    university: [
      { title: 'Certificates Issued', value: '2,847', icon: FileText, trend: '+127 this month' },
      { title: 'Students Verified', value: '1,923', icon: Users, trend: '94% success rate' },
      { title: 'Pending Reviews', value: '45', icon: Clock, trend: 'Avg. 12h processing' },
      { title: 'Fraud Detected', value: '12', icon: AlertTriangle, trend: '0.4% detection rate' }
    ],
    employer: [
      { title: 'Candidates Verified', value: '156', icon: Users, trend: '+23 this month' },
      { title: 'Certificates Checked', value: '342', icon: Shield, trend: '98% authentic' },
      { title: 'Time Saved', value: '48hrs', icon: Clock, trend: 'vs manual verification' },
      { title: 'Trust Score', value: '99.2%', icon: CheckCircle, trend: 'Platform reliability' }
    ],
    admin: [
      { title: 'Total Users', value: '15,647', icon: Users, trend: '+543 this month' },
      { title: 'Verifications', value: '89,234', icon: Shield, trend: '+1,247 this week' },
      { title: 'Fraud Cases', value: '23', icon: AlertTriangle, trend: '0.03% rate' },
      { title: 'System Uptime', value: '99.9%', icon: BarChart3, trend: 'Last 30 days' }
    ]
  };

  const recentActivity = [
    { 
      id: 1, 
      title: 'BSc Computer Science - MIT',
      status: 'verified',
      time: '2 hours ago',
      confidence: 98
    },
    { 
      id: 2, 
      title: 'MBA - Harvard Business School',
      status: 'pending',
      time: '1 day ago',
      confidence: null
    },
    { 
      id: 3, 
      title: 'PhD Engineering - Stanford',
      status: 'verified',
      time: '3 days ago',
      confidence: 95
    }
  ];

  return (
    <AppLayout userRole={userRole} userName={userName}>
      <div className="p-6 space-y-6">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-xl gradient-primary p-8 text-white shadow-strong">
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold">
                Welcome back, {userName}
              </h1>
              <p className="text-lg text-white/90">
                {userRole === 'student' && 'Track your certificate verification progress'}
                {userRole === 'university' && 'Monitor certificate issuance and verification'}
                {userRole === 'employer' && 'Verify candidate credentials instantly'}
                {userRole === 'admin' && 'Oversee platform operations and security'}
              </p>
              <Button 
                variant="secondary" 
                className="transition-bounce hover:shadow-medium"
                onClick={() => {
                  if (userRole === 'student' || userRole === 'university') navigate('/upload');
                  else if (userRole === 'employer') navigate('/upload');
                  else if (userRole === 'admin') navigate('/admin');
                }}
              >
                {userRole === 'student' && 'Upload New Certificate'}
                {userRole === 'university' && 'Issue Certificate'}
                {userRole === 'employer' && 'Verify Candidate'}
                {userRole === 'admin' && 'View Analytics'}
              </Button>
            </div>
            <div className="hidden lg:block">
              <img 
                src={heroImage} 
                alt="Certificate Authentication" 
                className="h-32 w-48 object-cover rounded-lg opacity-80"
              />
            </div>
          </div>
          <div className="absolute inset-0 bg-black/10"></div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats[userRole].map((stat, index) => (
            <Card key={index} className="transition-smooth hover:shadow-medium">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.trend}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="mr-2 h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Latest certificate verification updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 transition-smooth hover:bg-muted">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <Badge 
                      className={
                        activity.status === 'verified' 
                          ? 'status-verified' 
                          : activity.status === 'pending'
                          ? 'status-pending'
                          : 'status-rejected'
                      }
                    >
                      {activity.status}
                    </Badge>
                    {activity.confidence && (
                      <p className="text-xs text-muted-foreground">
                        {activity.confidence}% confidence
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Common tasks for {userRole}s
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {userRole === 'student' && (
                <>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/upload')}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload New Certificate
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/history')}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    View Verification History
                  </Button>
                  <Button variant="outline" className="w-full justify-start transition-smooth hover:shadow-soft">
                    <Shield className="mr-2 h-4 w-4" />
                    Download Blockchain Proof
                  </Button>
                </>
              )}
              
              {userRole === 'university' && (
                <>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/upload')}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Issue New Certificate
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/admin')}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Manage Students
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/admin')}
                  >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Analytics
                  </Button>
                </>
              )}

              {userRole === 'employer' && (
                <>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/upload')}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Verify Candidate
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/admin')}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Candidate Database
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-smooth hover:shadow-soft"
                    onClick={() => navigate('/history')}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Generate Report
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5 text-primary" />
              System Performance
            </CardTitle>
            <CardDescription>
              Real-time blockchain and verification metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Blockchain Sync</span>
                  <span className="text-success">100%</span>
                </div>
                <Progress value={100} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>OCR Accuracy</span>
                  <span className="text-success">98.7%</span>
                </div>
                <Progress value={98.7} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Verification Speed</span>
                  <span className="text-primary">2.3s avg</span>
                </div>
                <Progress value={85} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}