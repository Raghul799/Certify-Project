// Certificate database utilities - Mock Implementation
// This file provides mock data and functions while the database migration is being set up

import type {
  Certificate,
  CertificateInsert,
  CertificateWithDetails,
  VerificationRecord,
  VerificationRecordInsert,
  BlockchainRecord,
  Institution,
  CertificateSharing,
  CertificateFilter,
  CertificateStats,
  ApiResponse,
  PaginatedResponse,
  CertificateStatus,
  VerificationResult,
  DegreeType
} from '@/types/certificate';

// Mock data for development
const mockInstitutions: Institution[] = [
  {
    id: '1',
    name: 'Massachusetts Institute of Technology',
    domain: 'mit.edu',
    country: 'United States',
    verification_key: null,
    logo_url: null,
    contact_email: 'verify@mit.edu',
    website: 'https://mit.edu',
    is_verified: true,
    verification_method: 'domain_verification',
    status: 'active',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: null
  },
  {
    id: '2',
    name: 'Stanford University',
    domain: 'stanford.edu',
    country: 'United States',
    verification_key: null,
    logo_url: null,
    contact_email: 'verify@stanford.edu',
    website: 'https://stanford.edu',
    is_verified: true,
    verification_method: 'domain_verification',
    status: 'active',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: null
  },
  {
    id: '3',
    name: 'Harvard University',
    domain: 'harvard.edu',
    country: 'United States',
    verification_key: null,
    logo_url: null,
    contact_email: 'verify@harvard.edu',
    website: 'https://harvard.edu',
    is_verified: true,
    verification_method: 'domain_verification',
    status: 'active',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: null
  }
];

// Mock certificates storage
const mockCertificates = new Map<string, Certificate>();
const mockVerificationRecords = new Map<string, VerificationRecord[]>();
const mockBlockchainRecords = new Map<string, BlockchainRecord[]>();

// Generate mock certificate data
const generateMockCertificate = (userId: string, overrides: Partial<Certificate> = {}): Certificate => {
  const id = `cert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();
  
  return {
    id,
    user_id: userId,
    institution_id: mockInstitutions[Math.floor(Math.random() * mockInstitutions.length)].id,
    
    // File information
    original_filename: 'certificate.pdf',
    file_url: '/placeholder-certificate.pdf',
    file_type: 'application/pdf',
    file_size: 1024 * 1024, // 1MB
    file_hash: 'mock_hash_' + id,
    
    // Certificate details
    certificate_title: 'Bachelor of Science in Computer Science',
    student_name: 'John Doe',
    institution_name: 'Massachusetts Institute of Technology',
    course_name: 'Computer Science',
    degree_type: 'bachelor' as DegreeType,
    graduation_date: '2023-06-15',
    issue_date: '2023-07-01',
    certificate_number: 'MIT-CS-2023-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
    gpa: '3.85',
    honors: 'Magna Cum Laude',
    
    // Processing status
    status: 'verified' as CertificateStatus,
    processing_started_at: now,
    processing_completed_at: now,
    
    // Metadata
    upload_ip_address: '192.168.1.1',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    created_at: now,
    updated_at: now,
    
    ...overrides
  };
};

const generateMockVerificationRecord = (certificateId: string): VerificationRecord => {
  const now = new Date().toISOString();
  
  return {
    id: `verify_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    certificate_id: certificateId,
    
    result: 'authentic' as VerificationResult,
    confidence_score: 0.9847,
    risk_score: 0.0153,
    
    verification_method: 'ai_analysis',
    verified_by: null,
    verification_notes: 'Certificate passed all verification checks',
    
    ocr_extracted_text: 'Massachusetts Institute of Technology Bachelor of Science Computer Science John Doe...',
    ocr_confidence: 0.95,
    detected_anomalies: [],
    verification_checks: {
      image_quality: { passed: true, score: 0.98 },
      text_consistency: { passed: true, score: 0.96 },
      institution_format: { passed: true, score: 0.99 },
      security_features: { passed: true, score: 0.94 }
    },
    
    institution_verified: true,
    institution_response: 'Certificate validated by MIT registrar',
    institution_contacted_at: now,
    institution_responded_at: now,
    
    created_at: now,
    updated_at: now
  };
};

// Certificate CRUD operations
export class CertificateService {
  // Create a new certificate record
  static async createCertificate(certificate: CertificateInsert): Promise<ApiResponse<Certificate>> {
    try {
      const newCertificate = generateMockCertificate(certificate.user_id, certificate as Partial<Certificate>);
      mockCertificates.set(newCertificate.id, newCertificate);
      
      // Create mock verification record
      const verificationRecord = generateMockVerificationRecord(newCertificate.id);
      mockVerificationRecords.set(newCertificate.id, [verificationRecord]);
      
      return { success: true, data: newCertificate, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Get certificate by ID with optional related data
  static async getCertificateById(
    id: string, 
    includeRelated = false
  ): Promise<ApiResponse<CertificateWithDetails>> {
    try {
      const certificate = mockCertificates.get(id);
      
      if (!certificate) {
        return { success: false, data: null, error: 'Certificate not found' };
      }

      if (!includeRelated) {
        return { 
          success: true, 
          data: certificate as CertificateWithDetails, 
          error: null 
        };
      }

      // Get related data
      const institution = mockInstitutions.find(i => i.id === certificate.institution_id);
      const verificationRecords = mockVerificationRecords.get(id) || [];
      const blockchainRecords = mockBlockchainRecords.get(id) || [];

      const certificateWithDetails: CertificateWithDetails = {
        ...certificate,
        institution,
        verification_records: verificationRecords,
        blockchain_records: blockchainRecords,
        latest_verification: verificationRecords[0],
        sharing_records: []
      };

      return { success: true, data: certificateWithDetails, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Get certificates for a user with pagination and filtering
  static async getUserCertificates(
    userId: string,
    filter: CertificateFilter = {},
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<CertificateWithDetails>> {
    try {
      // Get user certificates
      let userCertificates = Array.from(mockCertificates.values())
        .filter(cert => cert.user_id === userId);

      // If no mock data exists for this user, generate some
      if (userCertificates.length === 0) {
        for (let i = 0; i < 3; i++) {
          const cert = generateMockCertificate(userId, {
            status: i === 0 ? 'verified' : i === 1 ? 'processing' : 'uploaded',
            degree_type: i === 0 ? 'bachelor' : i === 1 ? 'master' : 'phd',
            institution_name: mockInstitutions[i % mockInstitutions.length].name
          });
          mockCertificates.set(cert.id, cert);
          mockVerificationRecords.set(cert.id, [generateMockVerificationRecord(cert.id)]);
        }
        userCertificates = Array.from(mockCertificates.values())
          .filter(cert => cert.user_id === userId);
      }

      // Apply filters
      if (filter.status?.length) {
        userCertificates = userCertificates.filter(cert => filter.status!.includes(cert.status));
      }
      
      if (filter.institution_id?.length) {
        userCertificates = userCertificates.filter(cert => 
          cert.institution_id && filter.institution_id!.includes(cert.institution_id)
        );
      }
      
      if (filter.degree_type?.length) {
        userCertificates = userCertificates.filter(cert => 
          cert.degree_type && filter.degree_type!.includes(cert.degree_type)
        );
      }
      
      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        userCertificates = userCertificates.filter(cert => 
          cert.certificate_title?.toLowerCase().includes(searchLower) ||
          cert.student_name?.toLowerCase().includes(searchLower) ||
          cert.institution_name?.toLowerCase().includes(searchLower) ||
          cert.course_name?.toLowerCase().includes(searchLower)
        );
      }
      
      if (filter.verified_only) {
        userCertificates = userCertificates.filter(cert => 
          cert.status === 'verified' || cert.status === 'blockchain_confirmed'
        );
      }

      // Sort by created_at desc
      userCertificates.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      // Apply pagination
      const total = userCertificates.length;
      const totalPages = Math.ceil(total / limit);
      const offset = (page - 1) * limit;
      const paginatedCertificates = userCertificates.slice(offset, offset + limit);

      // Add related data
      const certificatesWithDetails: CertificateWithDetails[] = paginatedCertificates.map(cert => ({
        ...cert,
        institution: mockInstitutions.find(i => i.id === cert.institution_id),
        verification_records: mockVerificationRecords.get(cert.id) || [],
        blockchain_records: mockBlockchainRecords.get(cert.id) || [],
        latest_verification: mockVerificationRecords.get(cert.id)?.[0],
        sharing_records: []
      }));

      return {
        data: certificatesWithDetails,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrevious: page > 1
        },
        success: true,
        error: null
      };
    } catch (error) {
      return {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrevious: false
        },
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Update certificate status
  static async updateCertificateStatus(
    id: string, 
    status: Certificate['status']
  ): Promise<ApiResponse<Certificate>> {
    try {
      const certificate = mockCertificates.get(id);
      
      if (!certificate) {
        return { success: false, data: null, error: 'Certificate not found' };
      }

      certificate.status = status;
      certificate.updated_at = new Date().toISOString();
      
      if (status === 'processing') {
        certificate.processing_started_at = new Date().toISOString();
      } else if (status === 'verified' || status === 'rejected') {
        certificate.processing_completed_at = new Date().toISOString();
      }

      mockCertificates.set(id, certificate);

      return { success: true, data: certificate, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Update certificate extracted data (from OCR)
  static async updateCertificateData(
    id: string, 
    updates: Partial<Pick<Certificate, 
      'certificate_title' | 'student_name' | 'institution_name' | 
      'course_name' | 'degree_type' | 'graduation_date' | 'issue_date' | 
      'certificate_number' | 'gpa' | 'honors'
    >>
  ): Promise<ApiResponse<Certificate>> {
    try {
      const certificate = mockCertificates.get(id);
      
      if (!certificate) {
        return { success: false, data: null, error: 'Certificate not found' };
      }

      Object.assign(certificate, updates);
      certificate.updated_at = new Date().toISOString();
      
      mockCertificates.set(id, certificate);

      return { success: true, data: certificate, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Delete certificate
  static async deleteCertificate(id: string): Promise<ApiResponse<null>> {
    try {
      const deleted = mockCertificates.delete(id);
      mockVerificationRecords.delete(id);
      mockBlockchainRecords.delete(id);
      
      if (!deleted) {
        return { success: false, data: null, error: 'Certificate not found' };
      }

      return { success: true, data: null, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// Verification Records Service
export class VerificationService {
  // Create verification record
  static async createVerificationRecord(
    record: VerificationRecordInsert
  ): Promise<ApiResponse<VerificationRecord>> {
    try {
      const newRecord = generateMockVerificationRecord(record.certificate_id);
      Object.assign(newRecord, record);
      
      const existingRecords = mockVerificationRecords.get(record.certificate_id) || [];
      existingRecords.unshift(newRecord);
      mockVerificationRecords.set(record.certificate_id, existingRecords);

      return { success: true, data: newRecord, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Get verification records for certificate
  static async getVerificationRecords(
    certificateId: string
  ): Promise<ApiResponse<VerificationRecord[]>> {
    try {
      const records = mockVerificationRecords.get(certificateId) || [];
      return { success: true, data: records, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// Institution Service
export class InstitutionService {
  // Get all institutions
  static async getInstitutions(): Promise<ApiResponse<Institution[]>> {
    try {
      return { success: true, data: mockInstitutions, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Get institution by domain
  static async getInstitutionByDomain(domain: string): Promise<ApiResponse<Institution>> {
    try {
      const institution = mockInstitutions.find(i => i.domain === domain);
      
      if (!institution) {
        return { success: false, data: null, error: 'Institution not found' };
      }

      return { success: true, data: institution, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// Statistics and Analytics Service
export class AnalyticsService {
  // Get certificate statistics for a user
  static async getUserCertificateStats(userId: string): Promise<ApiResponse<CertificateStats>> {
    try {
      const userCertificates = Array.from(mockCertificates.values())
        .filter(cert => cert.user_id === userId);

      // If no data exists, generate some mock certificates first
      if (userCertificates.length === 0) {
        await CertificateService.getUserCertificates(userId); // This will generate mock data
      }

      const certificates = Array.from(mockCertificates.values())
        .filter(cert => cert.user_id === userId);
      
      const verificationRecords = certificates
        .map(cert => mockVerificationRecords.get(cert.id) || [])
        .flat();

      const stats: CertificateStats = {
        total: certificates.length,
        by_status: {
          uploaded: certificates.filter(c => c.status === 'uploaded').length,
          processing: certificates.filter(c => c.status === 'processing').length,
          ocr_complete: certificates.filter(c => c.status === 'ocr_complete').length,
          verified: certificates.filter(c => c.status === 'verified').length,
          rejected: certificates.filter(c => c.status === 'rejected').length,
          blockchain_pending: certificates.filter(c => c.status === 'blockchain_pending').length,
          blockchain_confirmed: certificates.filter(c => c.status === 'blockchain_confirmed').length,
          error: certificates.filter(c => c.status === 'error').length,
        },
        by_degree_type: {
          bachelor: certificates.filter(c => c.degree_type === 'bachelor').length,
          master: certificates.filter(c => c.degree_type === 'master').length,
          phd: certificates.filter(c => c.degree_type === 'phd').length,
          certificate: certificates.filter(c => c.degree_type === 'certificate').length,
          diploma: certificates.filter(c => c.degree_type === 'diploma').length,
          associate: certificates.filter(c => c.degree_type === 'associate').length,
          other: certificates.filter(c => c.degree_type === 'other').length,
        },
        by_verification_result: {
          pending: verificationRecords.filter(v => v.result === 'pending').length,
          authentic: verificationRecords.filter(v => v.result === 'authentic').length,
          suspicious: verificationRecords.filter(v => v.result === 'suspicious').length,
          fraudulent: verificationRecords.filter(v => v.result === 'fraudulent').length,
          unverifiable: verificationRecords.filter(v => v.result === 'unverifiable').length,
        },
        recent_uploads: certificates.filter(c => 
          new Date(c.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        ).length,
        average_processing_time: 2.5, // Mock: 2.5 hours
        fraud_detection_rate: 0.5 // Mock: 0.5%
      };

      return { success: true, data: stats, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// File upload utilities (mock)
export class FileService {
  // Upload file to storage (mock)
  static async uploadCertificateFile(
    file: File,
    userId: string,
    certificateId: string
  ): Promise<ApiResponse<{ fileUrl: string; filePath: string }>> {
    try {
      // Simulate file upload delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const fileExt = file.name.split('.').pop();
      const fileName = `${certificateId}.${fileExt}`;
      const filePath = `certificates/${userId}/${fileName}`;
      const fileUrl = `/mock-storage/${filePath}`;

      return {
        success: true,
        data: { fileUrl, filePath },
        error: null
      };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Delete file from storage (mock)
  static async deleteCertificateFile(filePath: string): Promise<ApiResponse<null>> {
    try {
      // Simulate delete operation
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true, data: null, error: null };
    } catch (error) {
      return { 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// Utility functions
export const generateCertificateHash = (certificate: Certificate): string => {
  const dataToHash = JSON.stringify({
    originalFilename: certificate.original_filename,
    fileHash: certificate.file_hash,
    certificateTitle: certificate.certificate_title,
    studentName: certificate.student_name,
    institutionName: certificate.institution_name,
    courseName: certificate.course_name,
    degreeType: certificate.degree_type,
    graduationDate: certificate.graduation_date,
    issueDate: certificate.issue_date,
    certificateNumber: certificate.certificate_number
  });

  return btoa(dataToHash).replace(/[+/=]/g, '').substring(0, 64);
};