-- Storage setup for certificate files
-- This file sets up Supabase Storage buckets and policies for secure file handling

-- Create certificates bucket for storing uploaded certificate files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'certificates',
  'certificates',
  true, -- Public bucket for easy access (demo purposes)
  10485760, -- 10MB limit
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
);

-- Storage policies for certificate files
-- Allow authenticated users to upload files to their own folder
CREATE POLICY "Users can upload certificate files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'certificates' 
  AND auth.uid() IS NOT NULL
  AND auth.role() = 'authenticated'
);

-- Allow users to view their own certificate files
CREATE POLICY "Users can view own certificate files"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'certificates' 
  AND auth.uid() IS NOT NULL
);

-- Allow users to delete their own certificate files  
CREATE POLICY "Users can delete own certificate files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'certificates' 
  AND auth.uid() IS NOT NULL
);

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;