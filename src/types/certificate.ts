// Certificate system types and interfaces
// This file contains all TypeScript types for the certificate verification system

import { Database } from '@/integrations/supabase/types';

// Database table types (these will be auto-generated after migration)
export type CertificateStatus = 
  | 'uploaded'
  | 'processing'
  | 'ocr_complete'
  | 'verified'
  | 'rejected'
  | 'blockchain_pending'
  | 'blockchain_confirmed'
  | 'error';

export type VerificationResult = 
  | 'pending'
  | 'authentic'
  | 'suspicious'
  | 'fraudulent'
  | 'unverifiable';

export type DegreeType = 
  | 'bachelor'
  | 'master'
  | 'phd'
  | 'certificate'
  | 'diploma'
  | 'associate'
  | 'other';

// Universal Certificate Types supported by Ultra-Sophisticated AI
export type UniversalCertificateType = 
  | 'participation'         // Participation certificates (hackathons, workshops, conferences)
  | 'completion'           // Course/training completion certificates
  | 'achievement'          // Achievement/award certificates (winners, recognition)
  | 'academic_degree'      // Academic degrees (bachelor, master, phd)
  | 'professional_certification' // Professional certifications (Adobe Certified, Google Cloud, etc.)
  | 'recognition_award'    // Recognition and award certificates
  | 'skill_certification'  // Skill-based certifications
  | 'training_completion'  // Training program completion certificates
  | 'other';

// Enhanced Certificate Event Categories
export type CertificateEventCategory = 
  | 'competition'          // Competitions, contests, hackathons
  | 'course'              // Academic courses, online courses
  | 'workshop'            // Workshops, seminars, bootcamps
  | 'conference'          // Conferences, summits, symposiums
  | 'hackathon'           // Hackathons, coding competitions, datathons
  | 'training'            // Training programs, professional development
  | 'examination'         // Exams, tests, assessments
  | 'graduation'          // Graduation ceremonies, convocations
  | 'recognition'         // Awards, honors, recognition events
  | 'other';

// Organization Types for better classification
export type OrganizationType = 
  | 'educational'         // Universities, colleges, schools
  | 'corporate'           // Companies, corporations, startups
  | 'government'          // Government agencies, ministries
  | 'nonprofit'           // NGOs, foundations, charities
  | 'other';

export type InstitutionStatus = 
  | 'active'
  | 'suspended'
  | 'pending_verification';

export type BlockchainNetwork = 
  | 'ethereum'
  | 'polygon'
  | 'hyperledger'
  | 'binance'
  | 'other';

export type BlockchainStatus = 
  | 'pending'
  | 'confirmed'
  | 'failed'
  | 'cancelled';

// Database row types (will match the actual database schema)
export interface Institution {
  id: string;
  name: string;
  domain: string | null;
  country: string | null;
  verification_key: string | null;
  logo_url: string | null;
  contact_email: string | null;
  website: string | null;
  is_verified: boolean;
  verification_method: string | null;
  status: InstitutionStatus;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Certificate {
  id: string;
  user_id: string;
  institution_id: string | null;
  
  // File information
  original_filename: string;
  file_url: string;
  file_type: string;
  file_size: number;
  file_hash: string | null;
  
  // Certificate details (extracted from OCR)
  certificate_title: string | null;
  student_name: string | null;
  institution_name: string | null;
  course_name: string | null;
  degree_type: DegreeType | null;
  graduation_date: string | null;
  issue_date: string | null;
  certificate_number: string | null;
  gpa: string | null;
  honors: string | null;
  
  // Processing status
  status: CertificateStatus;
  processing_started_at: string | null;
  processing_completed_at: string | null;
  
  // Metadata
  upload_ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
}

export interface VerificationRecord {
  id: string;
  certificate_id: string;
  
  // Verification results
  result: VerificationResult;
  confidence_score: number | null;
  risk_score: number | null;
  
  // Verification details
  verification_method: string | null;
  verified_by: string | null;
  verification_notes: string | null;
  
  // AI/OCR analysis results
  ocr_extracted_text: string | null;
  ocr_confidence: number | null;
  detected_anomalies: any; // JSON object
  verification_checks: any; // JSON object
  
  // Institution verification
  institution_verified: boolean | null;
  institution_response: string | null;
  institution_contacted_at: string | null;
  institution_responded_at: string | null;
  
  created_at: string;
  updated_at: string;
}

export interface BlockchainRecord {
  id: string;
  certificate_id: string;
  verification_record_id: string | null;
  
  // Blockchain details
  blockchain_network: BlockchainNetwork;
  transaction_hash: string | null;
  block_number: number | null;
  contract_address: string | null;
  gas_used: number | null;
  gas_price: string | null;
  
  // Hashes
  certificate_hash: string;
  metadata_hash: string | null;
  
  // Status
  status: BlockchainStatus;
  confirmation_blocks: number;
  
  // Cost tracking
  transaction_fee_wei: string | null;
  transaction_fee_usd: number | null;
  
  submitted_at: string | null;
  confirmed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VerificationHistory {
  id: string;
  certificate_id: string;
  user_id: string | null;
  
  action: string;
  description: string | null;
  old_status: string | null;
  new_status: string | null;
  
  metadata: any; // JSON object
  ip_address: string | null;
  user_agent: string | null;
  
  created_at: string;
}

export interface CertificateSharing {
  id: string;
  certificate_id: string;
  shared_by: string;
  shared_with_email: string | null;
  shared_with_user: string | null;
  
  // Sharing settings
  access_token: string;
  expires_at: string | null;
  view_count: number;
  max_views: number | null;
  
  // Permissions
  can_download: boolean;
  can_verify: boolean;
  
  // Status
  is_active: boolean;
  revoked_at: string | null;
  revoked_by: string | null;
  
  created_at: string;
  updated_at: string;
}

// Insert/Update types for database operations
export type InstitutionInsert = Omit<Institution, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type CertificateInsert = Omit<Certificate, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  institution_id?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type VerificationRecordInsert = Omit<VerificationRecord, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  verified_by?: string | null;
  verification_notes?: string | null;
  ocr_extracted_text?: string | null;
  detected_anomalies?: any;
  verification_checks?: any;
  institution_verified?: boolean | null;
  institution_response?: string | null;
  institution_contacted_at?: string | null;
  institution_responded_at?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type BlockchainRecordInsert = Omit<BlockchainRecord, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type CertificateSharingInsert = Omit<CertificateSharing, 'id' | 'created_at' | 'updated_at' | 'access_token'> & {
  id?: string;
  access_token?: string;
  created_at?: string;
  updated_at?: string;
};

// Complex types for UI components
export interface CertificateWithDetails extends Certificate {
  institution?: Institution;
  verification_records?: VerificationRecord[];
  blockchain_records?: BlockchainRecord[];
  latest_verification?: VerificationRecord;
  sharing_records?: CertificateSharing[];
}

export interface VerificationSummary {
  certificate: Certificate;
  verification: VerificationRecord | null;
  blockchain: BlockchainRecord | null;
  institution: Institution | null;
  history: VerificationHistory[];
}

// OCR and AI Processing types
export interface OCRResult {
  text: string;
  confidence: number;
  words: Array<{
    text: string;
    confidence: number;
    bbox: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
  lines: Array<{
    text: string;
    confidence: number;
    words: number[];
  }>;
}

export interface ExtractedCertificateData {
  studentName?: string;
  institutionName?: string;
  courseName?: string;
  degreeType?: DegreeType;
  graduationDate?: Date;
  issueDate?: Date;
  certificateNumber?: string;
  gpa?: string;
  honors?: string;
  confidence: number;
  rawText: string;
  
  // Enhanced AI analysis fields with Ultra-Sophisticated AI support
  eventName?: string;
  analysisReasoning?: string[];
  
  // Universal Certificate Classification (powered by Ultra-Sophisticated AI)
  universalCertificateType?: UniversalCertificateType;
  eventCategory?: CertificateEventCategory;
  organizationType?: OrganizationType;
  
  // Ultra-Sophisticated AI Validation Results
  zeroErrorValidation?: {
    conflictDetected: boolean;
    duplicateDetected: boolean;
    confidenceThresholdMet: boolean;
    humanLevelAccuracy: boolean;
  };
  
  // Processing metadata from Ultra-Sophisticated AI
  processingMetadata?: {
    analysisSteps: string[];
    totalProcessingTime: number;
    validationPassed: boolean;
    errorCount: number;
  };
}

export interface FraudDetectionResult {
  isFraudulent: boolean;
  riskScore: number; // 0-1
  anomalies: Array<{
    type: 'visual' | 'textual' | 'institutional' | 'format';
    description: string;
    severity: 'low' | 'medium' | 'high';
    confidence: number;
  }>;
  checks: {
    imageQuality: {
      passed: boolean;
      score: number;
      details: string;
    };
    textConsistency: {
      passed: boolean;
      score: number;
      details: string;
    };
    institutionVerification: {
      passed: boolean | null;
      score: number | null;
      details: string;
    };
    formatValidation: {
      passed: boolean;
      score: number;
      details: string;
    };
  };
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  success: boolean;
  error: string | null;
}

// Upload and processing types
export interface FileUploadProgress {
  stage: 'uploading' | 'processing' | 'ocr' | 'verification' | 'blockchain' | 'complete';
  progress: number; // 0-100
  message: string;
  error?: string;
}

export interface UploadResult {
  certificate: Certificate;
  fileUrl: string;
  success: boolean;
  error?: string;
}

// Search and filter types
export interface CertificateFilter {
  status?: CertificateStatus[];
  institution_id?: string[];
  degree_type?: DegreeType[];
  date_from?: Date;
  date_to?: Date;
  search?: string;
  verified_only?: boolean;
}

export interface InstitutionFilter {
  country?: string[];
  verified_only?: boolean;
  status?: InstitutionStatus[];
  search?: string;
}

// Statistics and analytics types
export interface CertificateStats {
  total: number;
  by_status: Record<CertificateStatus, number>;
  by_degree_type: Record<DegreeType, number>;
  by_verification_result: Record<VerificationResult, number>;
  recent_uploads: number; // last 30 days
  average_processing_time: number; // in hours
  fraud_detection_rate: number; // percentage
}

export interface InstitutionStats {
  total: number;
  verified: number;
  by_country: Record<string, number>;
  certificates_issued: number;
  average_verification_time: number;
}

// Webhook and notification types
export interface WebhookEvent {
  type: 'certificate.uploaded' | 'certificate.verified' | 'certificate.rejected' | 'blockchain.confirmed';
  data: {
    certificate_id: string;
    user_id: string;
    status: CertificateStatus;
    verification_result?: VerificationResult;
    timestamp: string;
  };
}

export interface NotificationPreferences {
  email_on_upload: boolean;
  email_on_verification: boolean;
  email_on_sharing: boolean;
  email_on_blockchain_confirmation: boolean;
  push_notifications: boolean;
}

// Utility types for forms and components
export interface CertificateFormData {
  file: File;
  expectedInstitution?: string;
  expectedStudentName?: string;
  notes?: string;
}

export interface ShareCertificateFormData {
  email?: string;
  expires_at?: Date;
  max_views?: number;
  can_download: boolean;
  can_verify: boolean;
  message?: string;
}

// Constants
export const CERTIFICATE_STATUS_LABELS: Record<CertificateStatus, string> = {
  uploaded: 'Uploaded',
  processing: 'Processing',
  ocr_complete: 'OCR Complete',
  verified: 'Verified',
  rejected: 'Rejected',
  blockchain_pending: 'Blockchain Pending',
  blockchain_confirmed: 'Blockchain Confirmed',
  error: 'Error'
};

export const VERIFICATION_RESULT_LABELS: Record<VerificationResult, string> = {
  pending: 'Pending',
  authentic: 'Authentic',
  suspicious: 'Suspicious',
  fraudulent: 'Fraudulent',
  unverifiable: 'Unverifiable'
};

export const DEGREE_TYPE_LABELS: Record<DegreeType, string> = {
  bachelor: "Bachelor's Degree",
  master: "Master's Degree",
  phd: 'PhD',
  certificate: 'Certificate',
  diploma: 'Diploma',
  associate: "Associate's Degree",
  other: 'Other'
};

// File upload constants
export const SUPPORTED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const SUPPORTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const SUPPORTED_DOCUMENT_EXTENSIONS = ['.pdf'] as const;

// Blockchain constants
export const BLOCKCHAIN_NETWORKS: Record<BlockchainNetwork, { name: string; chainId?: number }> = {
  ethereum: { name: 'Ethereum Mainnet', chainId: 1 },
  polygon: { name: 'Polygon', chainId: 137 },
  hyperledger: { name: 'Hyperledger Fabric' },
  binance: { name: 'Binance Smart Chain', chainId: 56 },
  other: { name: 'Other' }
};