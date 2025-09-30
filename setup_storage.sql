-- Create certificates storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'certificates',
  'certificates',
  true,
  52428800,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp']
) ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for certificates bucket
CREATE POLICY IF NOT EXISTS "Authenticated users can view certificates" ON storage.objects 
FOR SELECT USING (bucket_id = 'certificates' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Authenticated users can upload certificates" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'certificates' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Users can update own certificates" ON storage.objects 
FOR UPDATE USING (bucket_id = 'certificates' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Users can delete own certificates" ON storage.objects 
FOR DELETE USING (bucket_id = 'certificates' AND auth.role() = 'authenticated');