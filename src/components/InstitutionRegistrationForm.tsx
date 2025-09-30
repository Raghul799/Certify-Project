import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import {
  Building2,
  Globe,
  Mail,
  MapPin,
  Upload,
  CheckCircle,
  AlertTriangle,
  Loader2,
  FileText,
  Shield
} from 'lucide-react';
import { useInstitutionRegistration } from '../hooks/useInstitution';
import { InstitutionRegistrationData } from '../lib/institutionService';

interface InstitutionRegistrationFormProps {
  userId: string;
  onRegistrationComplete?: (institution: any) => void;
}

const countries = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 
  'France', 'Japan', 'South Korea', 'Singapore', 'India', 'Brazil', 
  'Mexico', 'South Africa', 'Nigeria', 'Other'
];

export const InstitutionRegistrationForm: React.FC<InstitutionRegistrationFormProps> = ({
  userId,
  onRegistrationComplete
}) => {
  const { isRegistering, institution, error, success, registerInstitution, reset } = useInstitutionRegistration();
  
  const [formData, setFormData] = useState<InstitutionRegistrationData>({
    name: '',
    domain: '',
    country: '',
    website: '',
    contact_email: '',
    description: ''
  });
  
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Institution name is required';
    }

    if (!formData.domain.trim()) {
      errors.domain = 'Domain is required';
    } else if (!/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/.test(formData.domain)) {
      errors.domain = 'Please enter a valid domain (e.g., university.edu)';
    }

    if (!formData.website.trim()) {
      errors.website = 'Website URL is required';
    } else if (!/^https?:\/\/.+\..+/.test(formData.website)) {
      errors.website = 'Please enter a valid website URL';
    }

    if (!formData.contact_email.trim()) {
      errors.contact_email = 'Contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email)) {
      errors.contact_email = 'Please enter a valid email address';
    }

    if (!formData.country) {
      errors.country = 'Country is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field: keyof InstitutionRegistrationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setValidationErrors(prev => ({ ...prev, logo: 'Logo file must be less than 5MB' }));
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setValidationErrors(prev => ({ ...prev, logo: 'Logo must be an image file' }));
        return;
      }

      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Clear logo validation error
      setValidationErrors(prev => ({ ...prev, logo: '' }));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const registrationData: InstitutionRegistrationData = {
        ...formData,
        logo: logoFile || undefined
      };

      const registeredInstitution = await registerInstitution(registrationData, userId);
      onRegistrationComplete?.(registeredInstitution);
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      domain: '',
      country: '',
      website: '',
      contact_email: '',
      description: ''
    });
    setLogoFile(null);
    setLogoPreview(null);
    setValidationErrors({});
    reset();
  };

  if (success && institution) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-green-600">
            <CheckCircle className="h-6 w-6" />
            <span>Registration Successful!</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Your institution has been registered successfully. A verification request has been submitted 
              and is pending review. You will be notified once the verification process is complete.
            </AlertDescription>
          </Alert>

          <div className="bg-muted p-4 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">{institution.name}</span>
              <Badge variant="outline">
                {institution.verification_status}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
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

          <div className="flex justify-between">
            <Button variant="outline" onClick={handleReset}>
              Register Another Institution
            </Button>
            <Button onClick={() => window.location.href = '/dashboard'}>
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Building2 className="h-6 w-6" />
          <span>Register Institution</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Register your educational institution to participate in the VerifyNest certificate verification network.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Institution Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Stanford University"
                  className={validationErrors.name ? 'border-red-500' : ''}
                />
                {validationErrors.name && (
                  <p className="text-sm text-red-500">{validationErrors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="domain">Domain *</Label>
                <Input
                  id="domain"
                  value={formData.domain}
                  onChange={(e) => handleInputChange('domain', e.target.value)}
                  placeholder="e.g., stanford.edu"
                  className={validationErrors.domain ? 'border-red-500' : ''}
                />
                {validationErrors.domain && (
                  <p className="text-sm text-red-500">{validationErrors.domain}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website">Website URL *</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://www.stanford.edu"
                  className={validationErrors.website ? 'border-red-500' : ''}
                />
                {validationErrors.website && (
                  <p className="text-sm text-red-500">{validationErrors.website}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                  <SelectTrigger className={validationErrors.country ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {validationErrors.country && (
                  <p className="text-sm text-red-500">{validationErrors.country}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact_email">Contact Email *</Label>
              <Input
                id="contact_email"
                type="email"
                value={formData.contact_email}
                onChange={(e) => handleInputChange('contact_email', e.target.value)}
                placeholder="registrar@stanford.edu"
                className={validationErrors.contact_email ? 'border-red-500' : ''}
              />
              {validationErrors.contact_email && (
                <p className="text-sm text-red-500">{validationErrors.contact_email}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Institution Logo */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Institution Logo</h3>
            
            <div className="space-y-2">
              <Label htmlFor="logo">Upload Logo (Optional)</Label>
              <div className="flex items-center space-x-4">
                <input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('logo')?.click()}
                  className="flex items-center space-x-2"
                >
                  <Upload className="h-4 w-4" />
                  <span>Choose Logo</span>
                </Button>
                {logoFile && (
                  <span className="text-sm text-muted-foreground">
                    {logoFile.name} ({(logoFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                )}
              </div>
              
              {logoPreview && (
                <div className="mt-2">
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-16 w-16 object-contain border rounded"
                  />
                </div>
              )}
              
              {validationErrors.logo && (
                <p className="text-sm text-red-500">{validationErrors.logo}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Additional Information</h3>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Brief description of your institution, accreditations, or special notes..."
                rows={4}
              />
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={handleReset}>
              Clear Form
            </Button>
            <Button type="submit" disabled={isRegistering}>
              {isRegistering ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Building2 className="h-4 w-4 mr-2" />
                  Register Institution
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};