// File upload utilities and validation
// Handles file validation, preprocessing, and secure upload to Supabase Storage

import { supabase } from '@/integrations/supabase/client';
import type { ApiResponse } from '@/types/certificate';
import { 
  SUPPORTED_FILE_TYPES, 
  MAX_FILE_SIZE, 
  SUPPORTED_IMAGE_EXTENSIONS, 
  SUPPORTED_DOCUMENT_EXTENSIONS 
} from '@/types/certificate';

// File validation errors
export enum FileValidationError {
  INVALID_TYPE = 'INVALID_TYPE',
  TOO_LARGE = 'TOO_LARGE',
  TOO_SMALL = 'TOO_SMALL',
  CORRUPTED = 'CORRUPTED',
  INVALID_NAME = 'INVALID_NAME'
}

export interface FileValidationResult {
  isValid: boolean;
  error?: FileValidationError;
  message?: string;
  metadata?: {
    actualSize: number;
    maxSize: number;
    actualType: string;
    detectedType?: string;
  };
}

export interface UploadProgress {
  stage: 'validating' | 'preprocessing' | 'uploading' | 'complete' | 'error';
  progress: number; // 0-100
  message: string;
  error?: string;
}

export interface UploadResult {
  success: boolean;
  fileUrl?: string;
  filePath?: string;
  fileHash?: string;
  metadata?: {
    originalName: string;
    size: number;
    type: string;
    uploadedAt: string;
  };
  error?: string;
}

// File validation functions
export class FileValidator {
  // Validate file type by checking MIME type and extension
  static validateFileType(file: File): FileValidationResult {
    const fileName = file.name.toLowerCase();
    const fileExtension = '.' + fileName.split('.').pop();
    const mimeType = file.type;

    // Check if MIME type is supported
    if (!SUPPORTED_FILE_TYPES.includes(mimeType as any)) {
      return {
        isValid: false,
        error: FileValidationError.INVALID_TYPE,
        message: `File type "${mimeType}" is not supported. Please use PDF, JPG, PNG, or WebP files.`,
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: mimeType
        }
      };
    }

    // Check if extension matches MIME type
    const isImageType = mimeType.startsWith('image/');
    const isPDFType = mimeType === 'application/pdf';

    if (isImageType && !SUPPORTED_IMAGE_EXTENSIONS.includes(fileExtension as any)) {
      return {
        isValid: false,
        error: FileValidationError.INVALID_TYPE,
        message: `Image file extension "${fileExtension}" does not match the detected type "${mimeType}".`,
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: mimeType,
          detectedType: fileExtension
        }
      };
    }

    if (isPDFType && !SUPPORTED_DOCUMENT_EXTENSIONS.includes(fileExtension as any)) {
      return {
        isValid: false,
        error: FileValidationError.INVALID_TYPE,
        message: `Document file extension "${fileExtension}" does not match the detected type "${mimeType}".`,
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: mimeType,
          detectedType: fileExtension
        }
      };
    }

    return { isValid: true };
  }

  // Validate file size
  static validateFileSize(file: File): FileValidationResult {
    const minSize = 1024; // 1KB minimum
    
    if (file.size > MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: FileValidationError.TOO_LARGE,
        message: `File size ${(file.size / (1024 * 1024)).toFixed(2)}MB exceeds the maximum allowed size of ${MAX_FILE_SIZE / (1024 * 1024)}MB.`,
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: file.type
        }
      };
    }

    if (file.size < minSize) {
      return {
        isValid: false,
        error: FileValidationError.TOO_SMALL,
        message: `File size ${file.size} bytes is too small. Minimum size is ${minSize} bytes.`,
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: file.type
        }
      };
    }

    return { isValid: true };
  }

  // Validate file name
  static validateFileName(file: File): FileValidationResult {
    const fileName = file.name;
    
    // Check for invalid characters
    const invalidChars = /[<>:"|?*\x00-\x1f]/;
    if (invalidChars.test(fileName)) {
      return {
        isValid: false,
        error: FileValidationError.INVALID_NAME,
        message: 'File name contains invalid characters. Please rename the file.',
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: file.type
        }
      };
    }

    // Check file name length
    if (fileName.length > 255) {
      return {
        isValid: false,
        error: FileValidationError.INVALID_NAME,
        message: 'File name is too long. Maximum length is 255 characters.',
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: file.type
        }
      };
    }

    return { isValid: true };
  }

  // Basic file integrity check (reads file header)
  static async validateFileIntegrity(file: File): Promise<FileValidationResult> {
    try {
      // Read first 1KB to check file signature
      const chunk = file.slice(0, 1024);
      const arrayBuffer = await chunk.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Check file signatures (magic numbers)
      const signatures = {
        pdf: [0x25, 0x50, 0x44, 0x46], // %PDF
        jpeg: [0xFF, 0xD8, 0xFF],
        png: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
        webp: [0x52, 0x49, 0x46, 0x46] // RIFF (WebP container)
      };

      let isValidSignature = false;

      if (file.type === 'application/pdf') {
        isValidSignature = signatures.pdf.every((byte, index) => uint8Array[index] === byte);
      } else if (file.type === 'image/jpeg') {
        isValidSignature = signatures.jpeg.every((byte, index) => uint8Array[index] === byte);
      } else if (file.type === 'image/png') {
        isValidSignature = signatures.png.every((byte, index) => uint8Array[index] === byte);
      } else if (file.type === 'image/webp') {
        // WebP has RIFF signature at start and WEBP at offset 8
        const riffCheck = signatures.webp.every((byte, index) => uint8Array[index] === byte);
        const webpCheck = uint8Array[8] === 0x57 && uint8Array[9] === 0x45 && 
                         uint8Array[10] === 0x42 && uint8Array[11] === 0x50;
        isValidSignature = riffCheck && webpCheck;
      }

      if (!isValidSignature) {
        return {
          isValid: false,
          error: FileValidationError.CORRUPTED,
          message: `File appears to be corrupted or not a valid ${file.type} file.`,
          metadata: {
            actualSize: file.size,
            maxSize: MAX_FILE_SIZE,
            actualType: file.type
          }
        };
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: FileValidationError.CORRUPTED,
        message: 'Unable to read file. The file may be corrupted.',
        metadata: {
          actualSize: file.size,
          maxSize: MAX_FILE_SIZE,
          actualType: file.type
        }
      };
    }
  }

  // Comprehensive file validation
  static async validateFile(file: File): Promise<FileValidationResult> {
    // Check file type
    const typeValidation = this.validateFileType(file);
    if (!typeValidation.isValid) return typeValidation;

    // Check file size
    const sizeValidation = this.validateFileSize(file);
    if (!sizeValidation.isValid) return sizeValidation;

    // Check file name
    const nameValidation = this.validateFileName(file);
    if (!nameValidation.isValid) return nameValidation;

    // Check file integrity
    const integrityValidation = await this.validateFileIntegrity(file);
    if (!integrityValidation.isValid) return integrityValidation;

    return { isValid: true };
  }
}

// File processing utilities
export class FileProcessor {
  // Generate SHA-256 hash of file content
  static async generateFileHash(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Compress image if it's too large (optional optimization)
  static async compressImage(file: File, maxWidth = 2048, quality = 0.8): Promise<File> {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        resolve(file);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        const newWidth = img.width * ratio;
        const newHeight = img.height * ratio;

        // Only compress if image is larger than max dimensions
        if (ratio >= 1) {
          resolve(file);
          return;
        }

        canvas.width = newWidth;
        canvas.height = newHeight;

        // Draw and compress
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: file.lastModified
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          },
          file.type,
          quality
        );
      };

      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  }

  // Extract metadata from file
  static async extractMetadata(file: File): Promise<Record<string, any>> {
    const metadata: Record<string, any> = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified).toISOString(),
      hash: await this.generateFileHash(file)
    };

    // Add image-specific metadata if it's an image
    if (file.type.startsWith('image/')) {
      try {
        const dimensions = await this.getImageDimensions(file);
        metadata.width = dimensions.width;
        metadata.height = dimensions.height;
        metadata.aspectRatio = dimensions.width / dimensions.height;
      } catch (error) {
        // Ignore dimension extraction errors
      }
    }

    return metadata;
  }

  // Get image dimensions
  private static async getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error('Unable to load image'));
      };
      img.src = URL.createObjectURL(file);
    });
  }
}

// Main file upload service
export class FileUploadService {
  // Upload file to Supabase Storage with comprehensive handling
  static async uploadFile(
    file: File,
    userId: string,
    certificateId: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    try {
      // Stage 1: Validation
      onProgress?.({
        stage: 'validating',
        progress: 10,
        message: 'Validating file...'
      });

      const validation = await FileValidator.validateFile(file);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.message || 'File validation failed'
        };
      }

      // Stage 2: Preprocessing
      onProgress?.({
        stage: 'preprocessing',
        progress: 30,
        message: 'Processing file...'
      });

      // Extract metadata
      const metadata = await FileProcessor.extractMetadata(file);
      
      // Optionally compress images
      const processedFile = await FileProcessor.compressImage(file);

      // Stage 3: Upload
      onProgress?.({
        stage: 'uploading',
        progress: 60,
        message: 'Uploading to secure storage...'
      });

      // Generate unique file path
      const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
      const timestamp = Date.now();
      const fileName = `${certificateId}_${timestamp}.${fileExtension}`;
      const filePath = `certificates/${userId}/${fileName}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('certificates')
        .upload(filePath, processedFile, {
          cacheControl: '3600',
          upsert: false,
          metadata: {
            originalName: file.name,
            uploadedBy: userId,
            certificateId: certificateId,
            ...metadata
          }
        });

      if (error) {
        return {
          success: false,
          error: `Upload failed: ${error.message}`
        };
      }

      // Get public URL (bucket is now public)
      const { data: urlData } = supabase.storage
        .from('certificates')
        .getPublicUrl(filePath);

      onProgress?.({
        stage: 'complete',
        progress: 100,
        message: 'Upload completed successfully!'
      });

      return {
        success: true,
        fileUrl: urlData.publicUrl,
        filePath: data.path,
        fileHash: metadata.hash,
        metadata: {
          originalName: file.name,
          size: processedFile.size,
          type: processedFile.type,
          uploadedAt: new Date().toISOString()
        }
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown upload error';
      
      onProgress?.({
        stage: 'error',
        progress: 0,
        message: 'Upload failed',
        error: errorMessage
      });

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  // Delete file from storage
  static async deleteFile(filePath: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase.storage
        .from('certificates')
        .remove([filePath]);

      if (error) {
        return { success: false, data: null, error: error.message };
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

  // Get file download URL (signed URL for private access)
  static async getDownloadUrl(filePath: string, expiresIn = 3600): Promise<ApiResponse<string>> {
    try {
      const { data, error } = await supabase.storage
        .from('certificates')
        .createSignedUrl(filePath, expiresIn);

      if (error) {
        return { success: false, data: null, error: error.message };
      }

      return { success: true, data: data.signedUrl, error: null };
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // List files for a user
  static async listUserFiles(userId: string): Promise<ApiResponse<any[]>> {
    try {
      const { data, error } = await supabase.storage
        .from('certificates')
        .list(`certificates/${userId}`, {
          limit: 100,
          offset: 0
        });

      if (error) {
        return { success: false, data: null, error: error.message };
      }

      return { success: true, data: data || [], error: null };
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

// Utility functions for file handling
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileIcon = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType === 'application/pdf') return '📄';
  return '📁';
};

export const isImageFile = (file: File): boolean => {
  return file.type.startsWith('image/');
};

export const isPDFFile = (file: File): boolean => {
  return file.type === 'application/pdf';
};