-- Certificate Storage Schema Migration
-- This migration creates the core tables for certificate storage, verification, and blockchain integration

-- Create certificate status enum
CREATE TYPE public.certificate_status AS ENUM (
  'uploaded',
  'processing', 
  'ocr_complete',
  'verified',
  'rejected',
  'blockchain_pending',
  'blockchain_confirmed',
  'error'
);

-- Create verification result enum
CREATE TYPE public.verification_result AS ENUM (
  'pending',
  'authentic',
  'suspicious',
  'fraudulent',
  'unverifiable'
);

-- Create institutions table (universities, colleges, certification bodies)
CREATE TABLE public.institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  domain TEXT, -- Official email domain (e.g., mit.edu)
  country TEXT,
  verification_key TEXT, -- Public key for certificate verification
  logo_url TEXT,
  contact_email TEXT,
  website TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_method TEXT, -- How the institution was verified
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending_verification')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  
  UNIQUE(domain),
  UNIQUE(name, country)
);

-- Create certificates table
CREATE TABLE public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  institution_id UUID REFERENCES public.institutions(id),
  
  -- File information
  original_filename TEXT NOT NULL,
  file_url TEXT NOT NULL, -- Supabase storage URL
  file_type TEXT NOT NULL, -- pdf, jpg, png, etc.
  file_size INTEGER NOT NULL, -- in bytes
  file_hash TEXT, -- SHA-256 hash of the original file
  
  -- Certificate details (extracted from OCR)
  certificate_title TEXT,
  student_name TEXT,
  institution_name TEXT,
  course_name TEXT,
  degree_type TEXT, -- bachelor, master, phd, certificate, diploma
  graduation_date DATE,
  issue_date DATE,
  certificate_number TEXT,
  gpa TEXT,
  honors TEXT, -- cum laude, magna cum laude, etc.
  
  -- Processing status
  status certificate_status DEFAULT 'uploaded',
  processing_started_at TIMESTAMP WITH TIME ZONE,
  processing_completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  upload_ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Add indexes for common queries
  INDEX (user_id),
  INDEX (institution_id),
  INDEX (status),
  INDEX (created_at),
  INDEX (file_hash)
);

-- Create verification_records table (stores AI/manual verification results)
CREATE TABLE public.verification_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id UUID REFERENCES public.certificates(id) ON DELETE CASCADE NOT NULL,
  
  -- Verification results
  result verification_result DEFAULT 'pending',
  confidence_score DECIMAL(5,4), -- 0.0000 to 1.0000 (e.g., 0.9847)
  risk_score DECIMAL(5,4), -- 0.0000 to 1.0000 (higher = more risky)
  
  -- Verification details
  verification_method TEXT, -- ai, manual, institution_confirmed, etc.
  verified_by UUID REFERENCES auth.users(id), -- User who performed verification
  verification_notes TEXT,
  
  -- AI/OCR analysis results
  ocr_extracted_text TEXT,
  ocr_confidence DECIMAL(5,4),
  detected_anomalies JSONB, -- Store array of detected issues
  verification_checks JSONB, -- Store results of various verification checks
  
  -- Institution verification
  institution_verified BOOLEAN,
  institution_response TEXT,
  institution_contacted_at TIMESTAMP WITH TIME ZONE,
  institution_responded_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  INDEX (certificate_id),
  INDEX (result),
  INDEX (confidence_score),
  INDEX (created_at)
);

-- Create blockchain_records table (stores blockchain transaction data)
CREATE TABLE public.blockchain_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id UUID REFERENCES public.certificates(id) ON DELETE CASCADE NOT NULL,
  verification_record_id UUID REFERENCES public.verification_records(id),
  
  -- Blockchain details
  blockchain_network TEXT NOT NULL, -- ethereum, polygon, hyperledger, etc.
  transaction_hash TEXT,
  block_number BIGINT,
  contract_address TEXT,
  gas_used INTEGER,
  gas_price TEXT, -- Store as string to handle large numbers
  
  -- Certificate hash stored on blockchain
  certificate_hash TEXT NOT NULL, -- SHA-256 hash of certificate + metadata
  metadata_hash TEXT, -- Hash of verification metadata
  
  -- Status tracking
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed', 'cancelled')),
  confirmation_blocks INTEGER DEFAULT 0,
  
  -- Cost tracking
  transaction_fee_wei TEXT, -- Store as string for precision
  transaction_fee_usd DECIMAL(10,4),
  
  -- Timestamps
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  INDEX (certificate_id),
  INDEX (transaction_hash),
  INDEX (status),
  INDEX (blockchain_network)
);

-- Create verification_history table (audit trail of all verification activities)
CREATE TABLE public.verification_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id UUID REFERENCES public.certificates(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  
  -- Activity details
  action TEXT NOT NULL, -- uploaded, ocr_started, verified, rejected, etc.
  description TEXT,
  old_status TEXT,
  new_status TEXT,
  
  -- Additional context
  metadata JSONB, -- Store any additional data related to the action
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  INDEX (certificate_id),
  INDEX (user_id),
  INDEX (action),
  INDEX (created_at)
);

-- Create certificate_sharing table (for sharing certificates with employers, etc.)
CREATE TABLE public.certificate_sharing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id UUID REFERENCES public.certificates(id) ON DELETE CASCADE NOT NULL,
  shared_by UUID REFERENCES auth.users(id) NOT NULL,
  shared_with_email TEXT,
  shared_with_user UUID REFERENCES auth.users(id),
  
  -- Sharing settings
  access_token TEXT UNIQUE NOT NULL, -- Unique token for accessing shared certificate
  expires_at TIMESTAMP WITH TIME ZONE,
  view_count INTEGER DEFAULT 0,
  max_views INTEGER,
  
  -- Permissions
  can_download BOOLEAN DEFAULT FALSE,
  can_verify BOOLEAN DEFAULT TRUE,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  revoked_at TIMESTAMP WITH TIME ZONE,
  revoked_by UUID REFERENCES auth.users(id),
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  INDEX (certificate_id),
  INDEX (shared_by),
  INDEX (access_token),
  INDEX (expires_at)
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blockchain_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_sharing ENABLE ROW LEVEL SECURITY;

-- RLS Policies for institutions
CREATE POLICY "Anyone can view verified institutions"
ON public.institutions
FOR SELECT
USING (is_verified = TRUE);

CREATE POLICY "Admins can manage institutions"
ON public.institutions
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Universities can manage their own institution"
ON public.institutions
FOR ALL
USING (created_by = auth.uid() AND public.has_role(auth.uid(), 'university'));

-- RLS Policies for certificates
CREATE POLICY "Users can view their own certificates"
ON public.certificates
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own certificates"
ON public.certificates
FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own certificates"
ON public.certificates
FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "Admins can view all certificates"
ON public.certificates
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Universities can view certificates from their institution"
ON public.certificates
FOR SELECT
USING (
  public.has_role(auth.uid(), 'university') 
  AND institution_id IN (
    SELECT id FROM public.institutions 
    WHERE created_by = auth.uid()
  )
);

-- RLS Policies for verification_records
CREATE POLICY "Users can view verification records for their certificates"
ON public.verification_records
FOR SELECT
USING (
  certificate_id IN (
    SELECT id FROM public.certificates WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can manage all verification records"
ON public.verification_records
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Universities can manage verification records for their certificates"
ON public.verification_records
FOR ALL
USING (
  public.has_role(auth.uid(), 'university') 
  AND certificate_id IN (
    SELECT c.id FROM public.certificates c
    JOIN public.institutions i ON c.institution_id = i.id
    WHERE i.created_by = auth.uid()
  )
);

-- RLS Policies for blockchain_records
CREATE POLICY "Users can view blockchain records for their certificates"
ON public.blockchain_records
FOR SELECT
USING (
  certificate_id IN (
    SELECT id FROM public.certificates WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can manage all blockchain records"
ON public.blockchain_records
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for verification_history
CREATE POLICY "Users can view history for their certificates"
ON public.verification_history
FOR SELECT
USING (
  certificate_id IN (
    SELECT id FROM public.certificates WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all verification history"
ON public.verification_history
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for certificate_sharing
CREATE POLICY "Users can manage their own certificate sharing"
ON public.certificate_sharing
FOR ALL
USING (shared_by = auth.uid());

CREATE POLICY "Shared users can view shared certificates"
ON public.certificate_sharing
FOR SELECT
USING (shared_with_user = auth.uid() OR shared_with_email = auth.email());

-- Functions for updating timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Add timestamp triggers to all relevant tables
CREATE TRIGGER update_institutions_updated_at
  BEFORE UPDATE ON public.institutions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_verification_records_updated_at
  BEFORE UPDATE ON public.verification_records
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_blockchain_records_updated_at
  BEFORE UPDATE ON public.blockchain_records
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_certificate_sharing_updated_at
  BEFORE UPDATE ON public.certificate_sharing
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to automatically create verification history entries
CREATE OR REPLACE FUNCTION public.log_certificate_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only log if status has changed
  IF (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) OR TG_OP = 'INSERT' THEN
    INSERT INTO public.verification_history (
      certificate_id,
      user_id,
      action,
      description,
      old_status,
      new_status,
      metadata
    ) VALUES (
      NEW.id,
      NEW.user_id,
      CASE 
        WHEN TG_OP = 'INSERT' THEN 'certificate_uploaded'
        ELSE 'status_changed'
      END,
      CASE 
        WHEN TG_OP = 'INSERT' THEN 'Certificate uploaded successfully'
        ELSE 'Certificate status changed from ' || COALESCE(OLD.status::TEXT, 'unknown') || ' to ' || NEW.status::TEXT
      END,
      CASE WHEN TG_OP = 'UPDATE' THEN OLD.status::TEXT ELSE NULL END,
      NEW.status::TEXT,
      jsonb_build_object(
        'filename', NEW.original_filename,
        'file_type', NEW.file_type,
        'operation', TG_OP
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Add trigger for automatic history logging
CREATE TRIGGER log_certificate_changes
  AFTER INSERT OR UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.log_certificate_status_change();

-- Function to generate secure sharing tokens
CREATE OR REPLACE FUNCTION public.generate_sharing_token()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
BEGIN
  -- Generate a random 32-character token
  RETURN encode(gen_random_bytes(24), 'base64url');
END;
$$;

-- Set default sharing token on insert
CREATE OR REPLACE FUNCTION public.set_default_sharing_token()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.access_token IS NULL THEN
    NEW.access_token = public.generate_sharing_token();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_sharing_token
  BEFORE INSERT ON public.certificate_sharing
  FOR EACH ROW
  EXECUTE FUNCTION public.set_default_sharing_token();

-- Insert some sample institutions for testing
INSERT INTO public.institutions (name, domain, country, is_verified) VALUES 
('Massachusetts Institute of Technology', 'mit.edu', 'United States', true),
('Stanford University', 'stanford.edu', 'United States', true),
('Harvard University', 'harvard.edu', 'United States', true),
('University of Cambridge', 'cam.ac.uk', 'United Kingdom', true),
('University of Oxford', 'ox.ac.uk', 'United Kingdom', true);

-- Create indexes for better performance
CREATE INDEX idx_certificates_user_status ON public.certificates(user_id, status);
CREATE INDEX idx_certificates_institution_status ON public.certificates(institution_id, status);
CREATE INDEX idx_verification_records_certificate_result ON public.verification_records(certificate_id, result);
CREATE INDEX idx_blockchain_records_certificate_status ON public.blockchain_records(certificate_id, status);
CREATE INDEX idx_verification_history_certificate_created ON public.verification_history(certificate_id, created_at DESC);
CREATE INDEX idx_certificate_sharing_token_active ON public.certificate_sharing(access_token, is_active);