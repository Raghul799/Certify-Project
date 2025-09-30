// Simplified institution service that works with existing schema
// This will be expanded once we have the proper database tables

export interface InstitutionRegistrationData {
  name: string;
  domain: string;
  country: string;
  website: string;
  contact_email: string;
  description?: string;
  logo?: File;
}

export interface InstitutionProfile {
  id: string;
  name: string;
  domain: string;
  country: string;
  website: string;
  contact_email: string;
  logo_url?: string;
  is_verified: boolean;
  verification_method?: string;
  verification_status: 'pending' | 'approved' | 'rejected' | 'suspended';
  institution_type: 'university' | 'college' | 'institute' | 'academy' | 'school' | 'other';
  reputation_score: number;
  total_certificates: number;
  verified_certificates: number;
  created_at: string;
  updated_at: string;
}

export interface InstitutionVerificationRequest {
  institution_id: string;
  verification_method: 'domain' | 'document' | 'manual' | 'api';
  supporting_documents?: string[];
  verification_notes?: string;
  requested_by: string;
}

export interface DomainVerificationChallenge {
  domain: string;
  method: 'dns' | 'file' | 'meta';
  verification_code: string;
  challenge_token: string;
  expires_at: Date;
  instructions: string;
}

export interface InstitutionStats {
  total_certificates: number;
  verified_certificates: number;
  pending_certificates: number;
  rejected_certificates: number;
  verification_rate: number;
  avg_processing_time: number;
  monthly_volume: number;
  reputation_score: number;
}

export class InstitutionVerificationService {
  
  // Mock data for demonstration - in real implementation, this would use Supabase
  private static institutionStore = new Map<string, InstitutionProfile>();
  private static verificationRequests = new Map<string, InstitutionVerificationRequest>();
  private static domainChallenges = new Map<string, DomainVerificationChallenge>();
  
  static async registerInstitution(
    data: InstitutionRegistrationData,
    user_id: string
  ): Promise<InstitutionProfile> {
    try {
      const institution_id = `inst_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Simulate logo upload
      let logo_url: string | undefined;
      if (data.logo) {
        logo_url = URL.createObjectURL(data.logo);
      }
      
      const institution: InstitutionProfile = {
        id: institution_id,
        name: data.name,
        domain: data.domain,
        country: data.country,
        website: data.website,
        contact_email: data.contact_email,
        logo_url,
        is_verified: false,
        verification_status: 'pending',
        institution_type: 'university', // Default type, could be from registration form
        reputation_score: 50, // Starting score
        total_certificates: 0,
        verified_certificates: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      this.institutionStore.set(institution_id, institution);
      
      // Create verification request
      await this.createVerificationRequest({
        institution_id,
        verification_method: 'domain',
        verification_notes: data.description,
        requested_by: user_id
      });
      
      return institution;
      
    } catch (error) {
      throw new Error(`Institution registration failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  static async createVerificationRequest(
    request: InstitutionVerificationRequest
  ): Promise<void> {
    const request_id = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.verificationRequests.set(request_id, request);
  }
  
  static async getInstitutionById(id: string): Promise<InstitutionProfile | null> {
    return this.institutionStore.get(id) || null;
  }
  
  static async searchInstitutions(
    query?: string,
    country?: string,
    verified_only = false,
    limit = 50,
    offset = 0
  ): Promise<InstitutionProfile[]> {
    let institutions = Array.from(this.institutionStore.values());
    
    if (query) {
      const searchQuery = query.toLowerCase();
      institutions = institutions.filter(inst => 
        inst.name.toLowerCase().includes(searchQuery) ||
        inst.domain.toLowerCase().includes(searchQuery)
      );
    }
    
    if (country) {
      institutions = institutions.filter(inst => inst.country === country);
    }
    
    if (verified_only) {
      institutions = institutions.filter(inst => inst.is_verified);
    }
    
    // Sort by creation date (newest first)
    institutions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    // Apply pagination
    return institutions.slice(offset, offset + limit);
  }
  
  static async getInstitutionStats(institution_id: string): Promise<InstitutionStats> {
    // Mock statistics - in real implementation, this would query actual data
    return {
      total_certificates: Math.floor(Math.random() * 1000) + 50,
      verified_certificates: Math.floor(Math.random() * 800) + 40,
      pending_certificates: Math.floor(Math.random() * 50) + 5,
      rejected_certificates: Math.floor(Math.random() * 20) + 2,
      verification_rate: Math.round((Math.random() * 30 + 70) * 100) / 100, // 70-100%
      avg_processing_time: Math.round((Math.random() * 48 + 2) * 100) / 100, // 2-50 hours
      monthly_volume: Math.floor(Math.random() * 100) + 10,
      reputation_score: Math.floor(Math.random() * 30 + 70) // 70-100
    };
  }
  
  static async initiateDomainVerification(
    institution_id: string,
    domain: string,
    method: 'dns' | 'file' | 'meta' = 'file'
  ): Promise<DomainVerificationChallenge> {
    const challenge_token = this.generateVerificationToken();
    const verification_code = `verifynest-${challenge_token}`;
    const expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    let instructions = '';
    
    switch (method) {
      case 'file':
        instructions = `Upload a file named 'verifynest-verification.txt' to your domain's root directory (${domain}/.well-known/verifynest-verification.txt) containing: ${verification_code}`;
        break;
      case 'dns':
        instructions = `Create a TXT record for '_verifynest.${domain}' with the value: ${verification_code}`;
        break;
      case 'meta':
        instructions = `Add this meta tag to your website's homepage: <meta name="verifynest-verification" content="${verification_code}">`;
        break;
    }
    
    const challenge: DomainVerificationChallenge = {
      domain,
      method,
      verification_code,
      challenge_token,
      expires_at,
      instructions
    };
    
    this.domainChallenges.set(`${institution_id}_${domain}`, challenge);
    
    return challenge;
  }
  
  static async verifyDomain(
    institution_id: string,
    domain: string
  ): Promise<{ verified: boolean; error?: string }> {
    const challenge = this.domainChallenges.get(`${institution_id}_${domain}`);
    
    if (!challenge) {
      return { verified: false, error: 'No verification challenge found' };
    }
    
    if (new Date() > challenge.expires_at) {
      return { verified: false, error: 'Verification challenge has expired' };
    }
    
    try {
      let verified = false;
      
      switch (challenge.method) {
        case 'file':
          verified = await this.verifyFileMethod(domain, challenge.verification_code);
          break;
        case 'dns':
          verified = await this.verifyDNSMethod(domain, challenge.verification_code);
          break;
        case 'meta':
          verified = await this.verifyMetaMethod(domain, challenge.verification_code);
          break;
      }
      
      if (verified) {
        // Update institution verification status
        const institution = this.institutionStore.get(institution_id);
        if (institution) {
          institution.is_verified = true;
          institution.verification_status = 'approved';
          institution.verification_method = 'domain';
          institution.updated_at = new Date().toISOString();
          this.institutionStore.set(institution_id, institution);
        }
        
        // Remove the challenge
        this.domainChallenges.delete(`${institution_id}_${domain}`);
      }
      
      return { verified };
      
    } catch (error) {
      return { 
        verified: false, 
        error: error instanceof Error ? error.message : 'Verification failed' 
      };
    }
  }
  
  static async updateInstitutionStatus(
    institution_id: string,
    status: 'pending' | 'approved' | 'rejected' | 'suspended',
    admin_notes?: string
  ): Promise<void> {
    const institution = this.institutionStore.get(institution_id);
    if (!institution) {
      throw new Error('Institution not found');
    }
    
    institution.verification_status = status;
    institution.is_verified = status === 'approved';
    institution.updated_at = new Date().toISOString();
    
    this.institutionStore.set(institution_id, institution);
  }
  
  static async getAllInstitutions(): Promise<InstitutionProfile[]> {
    return Array.from(this.institutionStore.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }
  
  static async getVerificationRequests(): Promise<Array<InstitutionVerificationRequest & { institution: InstitutionProfile }>> {
    const requests = Array.from(this.verificationRequests.values());
    
    return requests.map(request => {
      const institution = this.institutionStore.get(request.institution_id);
      return {
        ...request,
        institution: institution!
      };
    }).filter(req => req.institution);
  }
  
  private static generateVerificationToken(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  
  private static async verifyFileMethod(domain: string, verification_code: string): Promise<boolean> {
    try {
      // Simulate file verification - in real implementation, this would make an HTTP request
      // For demo purposes, we'll randomly succeed/fail
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
      return Math.random() > 0.3; // 70% success rate
    } catch {
      return false;
    }
  }
  
  private static async verifyDNSMethod(domain: string, verification_code: string): Promise<boolean> {
    try {
      // Simulate DNS verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      return Math.random() > 0.4; // 60% success rate (DNS is more complex)
    } catch {
      return false;
    }
  }
  
  private static async verifyMetaMethod(domain: string, verification_code: string): Promise<boolean> {
    try {
      // Simulate meta tag verification
      await new Promise(resolve => setTimeout(resolve, 800));
      return Math.random() > 0.2; // 80% success rate (easiest method)
    } catch {
      return false;
    }
  }

  // Initialize mock data for demonstration
  static initializeMockData() {
    if (this.institutionStore.size > 0) return; // Already initialized

    const mockInstitutions: InstitutionProfile[] = [
      {
        id: 'inst_mock_1',
        name: 'Harvard University',
        domain: 'harvard.edu',
        country: 'United States',
        website: 'https://harvard.edu',
        contact_email: 'admin@harvard.edu',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'university',
        reputation_score: 98,
        total_certificates: 15420,
        verified_certificates: 15200,
        created_at: '2020-01-15T00:00:00Z',
        updated_at: '2024-01-15T00:00:00Z'
      },
      {
        id: 'inst_mock_2',
        name: 'Massachusetts Institute of Technology',
        domain: 'mit.edu',
        country: 'United States',
        website: 'https://mit.edu',
        contact_email: 'admin@mit.edu',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'institute',
        reputation_score: 96,
        total_certificates: 12800,
        verified_certificates: 12650,
        created_at: '2020-03-10T00:00:00Z',
        updated_at: '2024-01-10T00:00:00Z'
      },
      {
        id: 'inst_mock_3',
        name: 'University of Oxford',
        domain: 'ox.ac.uk',
        country: 'United Kingdom',
        website: 'https://ox.ac.uk',
        contact_email: 'admin@ox.ac.uk',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'university',
        reputation_score: 95,
        total_certificates: 9800,
        verified_certificates: 9650,
        created_at: '2020-05-20T00:00:00Z',
        updated_at: '2024-01-05T00:00:00Z'
      },
      {
        id: 'inst_mock_4',
        name: 'Stanford University',
        domain: 'stanford.edu',
        country: 'United States',
        website: 'https://stanford.edu',
        contact_email: 'admin@stanford.edu',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'university',
        reputation_score: 94,
        total_certificates: 11200,
        verified_certificates: 11050,
        created_at: '2020-02-28T00:00:00Z',
        updated_at: '2024-01-12T00:00:00Z'
      },
      {
        id: 'inst_mock_5',
        name: 'University of Toronto',
        domain: 'utoronto.ca',
        country: 'Canada',
        website: 'https://utoronto.ca',
        contact_email: 'admin@utoronto.ca',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'university',
        reputation_score: 92,
        total_certificates: 8900,
        verified_certificates: 8750,
        created_at: '2020-06-15T00:00:00Z',
        updated_at: '2024-01-08T00:00:00Z'
      },
      {
        id: 'inst_mock_6',
        name: 'Technical University of Munich',
        domain: 'tum.de',
        country: 'Germany',
        website: 'https://tum.de',
        contact_email: 'admin@tum.de',
        logo_url: undefined,
        is_verified: false,
        verification_status: 'pending',
        institution_type: 'university',
        reputation_score: 85,
        total_certificates: 3200,
        verified_certificates: 3100,
        created_at: '2023-09-10T00:00:00Z',
        updated_at: '2023-12-20T00:00:00Z'
      },
      {
        id: 'inst_mock_7',
        name: 'Indian Institute of Technology Delhi',
        domain: 'iitd.ac.in',
        country: 'India',
        website: 'https://iitd.ac.in',
        contact_email: 'admin@iitd.ac.in',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'institute',
        reputation_score: 90,
        total_certificates: 7500,
        verified_certificates: 7350,
        created_at: '2021-01-20T00:00:00Z',
        updated_at: '2024-01-15T00:00:00Z'
      },
      {
        id: 'inst_mock_8',
        name: 'National University of Singapore',
        domain: 'nus.edu.sg',
        country: 'Singapore',
        website: 'https://nus.edu.sg',
        contact_email: 'admin@nus.edu.sg',
        logo_url: undefined,
        is_verified: true,
        verification_status: 'approved',
        institution_type: 'university',
        reputation_score: 88,
        total_certificates: 6800,
        verified_certificates: 6700,
        created_at: '2021-03-15T00:00:00Z',
        updated_at: '2024-01-10T00:00:00Z'
      }
    ];

    mockInstitutions.forEach(institution => {
      this.institutionStore.set(institution.id, institution);
    });
  }
}

// Initialize mock data when the module is loaded
InstitutionVerificationService.initializeMockData();