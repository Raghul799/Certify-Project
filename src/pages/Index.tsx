import { useState } from 'react';
import { Shield, ArrowRight, CheckCircle, Upload, BarChart3, Users, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import heroImage from '@/assets/hero-certificate.jpg';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-soft">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
              Certify
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <DarkModeToggle />
            <div className="hidden md:flex space-x-6">
              <Link to="/test" className="text-sm text-muted-foreground hover:text-primary transition-smooth">
                Test System
              </Link>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-primary transition-smooth">
                Features
              </Link>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-primary transition-smooth">
                Pricing
              </Link>
              <Link to="/admin" className="text-sm text-muted-foreground hover:text-primary transition-smooth">
                Admin
              </Link>
            </div>
            <Link to="/login">
              <Button variant="ghost" className="transition-smooth hover:shadow-soft">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button className="transition-bounce hover:shadow-medium">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="status-verified mb-4">
                  🚀 Trusted by 500+ Institutions
                </Badge>
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  Verify Academic
                  <span className="bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
                    {" "}Certificates
                  </span>
                  <br />Instantly
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg">
                  Secure, blockchain-powered certificate authentication with AI fraud detection. 
                  Verify credentials in seconds, not days.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button size="lg" className="transition-bounce hover:shadow-strong">
                    Start Verifying
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" size="lg" className="transition-smooth hover:shadow-medium">
                    View Demo
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-8">
                <div className="text-center">
                  <p className="text-2xl font-bold">99.7%</p>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">2.3s</p>
                  <p className="text-sm text-muted-foreground">Avg Speed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">500+</p>
                  <p className="text-sm text-muted-foreground">Institutions</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-strong">
                <img 
                  src={heroImage} 
                  alt="Certificate Verification Platform" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 gradient-primary opacity-20"></div>
              </div>
              
              {/* Floating Cards */}
              <div className="absolute -top-4 -left-4 hidden lg:block">
                <Card className="shadow-medium bg-background/95 backdrop-blur">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-sm font-medium">Blockchain Verified</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="absolute -bottom-4 -right-4 hidden lg:block">
                <Card className="shadow-medium bg-background/95 backdrop-blur">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">AI Fraud Detection</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">
              Secure, Fast, Trustworthy
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our platform combines cutting-edge technology to deliver the most reliable 
              certificate verification system available.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            
            <Card className="shadow-medium transition-smooth hover:shadow-strong">
              <CardHeader className="text-center">
                <div className="mx-auto h-12 w-12 rounded-full gradient-primary flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Blockchain Security</CardTitle>
                <CardDescription>
                  Immutable records stored on blockchain ensure certificates cannot be tampered with
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="shadow-medium transition-smooth hover:shadow-strong">
              <CardHeader className="text-center">
                <div className="mx-auto h-12 w-12 rounded-full gradient-success flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <CardTitle>AI Fraud Detection</CardTitle>
                <CardDescription>
                  Advanced machine learning algorithms detect fraudulent documents with 99.7% accuracy
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="shadow-medium transition-smooth hover:shadow-strong">
              <CardHeader className="text-center">
                <div className="mx-auto h-12 w-12 rounded-full bg-warning text-warning-foreground flex items-center justify-center mb-4">
                  <Upload className="h-6 w-6" />
                </div>
                <CardTitle>Instant Verification</CardTitle>
                <CardDescription>
                  Upload and verify certificates in seconds with real-time processing and results
                </CardDescription>
              </CardHeader>
            </Card>

          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <p className="text-3xl font-bold">15,647</p>
              <p className="text-muted-foreground">Active Users</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
              <p className="text-3xl font-bold">89,234</p>
              <p className="text-muted-foreground">Certificates Verified</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Globe className="h-5 w-5 text-warning" />
              </div>
              <p className="text-3xl font-bold">45</p>
              <p className="text-muted-foreground">Countries</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <p className="text-3xl font-bold">99.97%</p>
              <p className="text-muted-foreground">Uptime</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto space-y-8">
            <h2 className="text-3xl lg:text-4xl font-bold">
              Ready to Secure Your Certificates?
            </h2>
            <p className="text-xl text-white/90">
              Join thousands of institutions and individuals who trust Certify 
              for their certificate verification needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" variant="secondary" className="transition-bounce hover:shadow-strong">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary transition-smooth">
                  View Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="flex h-6 w-6 items-center justify-center rounded gradient-primary">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold">Certify</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Securing academic credentials with blockchain technology and AI-powered fraud detection.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Product</h4>
              <div className="space-y-2 text-sm">
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Features
                </Link>
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Pricing
                </Link>
                <Link to="/dashboard" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Demo
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Company</h4>
              <div className="space-y-2 text-sm">
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  About
                </Link>
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Contact
                </Link>
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Careers
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Resources</h4>
              <div className="space-y-2 text-sm">
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Documentation
                </Link>
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  API
                </Link>
                <Link to="/login" className="block text-muted-foreground hover:text-primary transition-smooth">
                  Support
                </Link>
              </div>
            </div>

          </div>

          <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © 2025 Certify. All rights to be reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="/login" className="text-sm text-muted-foreground hover:text-primary transition-smooth">
                Privacy Policy
              </Link>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-primary transition-smooth">
                Terms of Service
              </Link>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
};

export default Index;
