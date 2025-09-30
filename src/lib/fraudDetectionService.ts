import { ExtractedCertificateData } from '../types/certificate';

// Fraud detection result types
export interface FraudIndicator {
  type: 'format' | 'content' | 'temporal' | 'institutional' | 'statistical';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  confidence: number;
  details: string;
}

export interface AuthenticityMarker {
  type: 'watermark' | 'seal' | 'signature' | 'format' | 'institution';
  present: boolean;
  confidence: number;
  description: string;
}

export interface FraudAnalysisResult {
  overallScore: number; // 0-100, higher is more authentic
  riskLevel: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  indicators: FraudIndicator[];
  authenticityMarkers: AuthenticityMarker[];
  recommendations: string[];
  analysisTimestamp: Date;
  processingTime: number;
}

// Known institutional patterns and formats
interface InstitutionPattern {
  name: string;
  commonFormats: string[];
  requiredFields: string[];
  suspiciousPatterns: string[];
  authenticityMarkers: string[];
}

// Statistical anomaly detection
interface StatisticalAnalysis {
  textDensity: number;
  formatConsistency: number;
  languagePatterns: number;
  structuralIntegrity: number;
}

class FormatValidator {
  // Validate certificate format and structure
  static validateFormat(data: ExtractedCertificateData): FraudIndicator[] {
    const indicators: FraudIndicator[] = [];
    
    // Check for required fields
    const requiredFields = ['studentName', 'courseName', 'institutionName'];
    const missingFields = requiredFields.filter(field => !data[field as keyof ExtractedCertificateData]);
    
    if (missingFields.length > 0) {
      indicators.push({
        type: 'format',
        severity: 'high',
        description: 'Missing critical certificate fields',
        confidence: 0.9,
        details: `Missing fields: ${missingFields.join(', ')}`
      });
    }
    
    // Check date format and logic
    if (data.issueDate && data.graduationDate) {
      const issueDate = new Date(data.issueDate);
      const graduationDate = new Date(data.graduationDate);
      
      if (issueDate < graduationDate) {
        indicators.push({
          type: 'temporal',
          severity: 'medium',
          description: 'Issue date before graduation date',
          confidence: 0.8,
          details: `Issue: ${data.issueDate}, Graduation: ${data.graduationDate}`
        });
      }
      
      // Check for future dates
      const now = new Date();
      if (issueDate > now || graduationDate > now) {
        indicators.push({
          type: 'temporal',
          severity: 'critical',
          description: 'Future dates detected',
          confidence: 0.95,
          details: 'Certificate contains future dates'
        });
      }
    }
    
    return indicators;
  }
}

class ContentAnalyzer {
  // Analyze text content for suspicious patterns
  static analyzeContent(data: ExtractedCertificateData, rawText: string): FraudIndicator[] {
    const indicators: FraudIndicator[] = [];
    
    // Check for suspicious text patterns
    const suspiciousPatterns = [
      /fake|counterfeit|duplicate|copy/gi,
      /template|sample|example/gi,
      /\[.*?\]|{.*?}|\(.*?\)/g, // Placeholder text
      /xxx|aaa|bbb|test/gi
    ];
    
    suspiciousPatterns.forEach((pattern, index) => {
      if (pattern.test(rawText)) {
        const patternNames = [
          'Fraudulent language detected',
          'Template language found',
          'Placeholder text detected',
          'Test content identified'
        ];
        
        indicators.push({
          type: 'content',
          severity: index < 2 ? 'critical' : 'medium',
          description: patternNames[index],
          confidence: 0.85,
          details: `Pattern matched: ${pattern.source}`
        });
      }
    });
    
    // Check text quality and OCR confidence
    const textLength = rawText.length;
    const wordCount = rawText.split(/\s+/).length;
    const avgWordLength = textLength / wordCount;
    
    if (avgWordLength < 3 || avgWordLength > 15) {
      indicators.push({
        type: 'statistical',
        severity: 'medium',
        description: 'Unusual text characteristics',
        confidence: 0.7,
        details: `Average word length: ${avgWordLength.toFixed(2)}`
      });
    }
    
    return indicators;
  }
}

class InstitutionValidator {
  private static knownInstitutions: InstitutionPattern[] = [
    {
      name: 'University',
      commonFormats: ['Bachelor of', 'Master of', 'Doctor of', 'Certificate of'],
      requiredFields: ['institution', 'courseName', 'studentName', 'issueDate'],
      suspiciousPatterns: ['online university', 'instant degree'],
      authenticityMarkers: ['seal', 'signature', 'accreditation number']
    },
    {
      name: 'Professional Certification',
      commonFormats: ['Certified', 'Professional', 'Associate', 'Expert'],
      requiredFields: ['institution', 'certificationName', 'holderName', 'validityPeriod'],
      suspiciousPatterns: ['pay for certificate', 'no exam required'],
      authenticityMarkers: ['certification body', 'license number', 'verification code']
    }
  ];
  
  static validateInstitution(data: ExtractedCertificateData): FraudIndicator[] {
    const indicators: FraudIndicator[] = [];
    
    if (!data.institutionName) {
      return indicators;
    }
    
    const institution = data.institutionName.toLowerCase();
    
    // Check for suspicious institution names
    const suspiciousKeywords = [
      'university of life',
      'international university',
      'global institute',
      'online academy',
      'instant degree'
    ];
    
    suspiciousKeywords.forEach(keyword => {
      if (institution.includes(keyword)) {
        indicators.push({
          type: 'institutional',
          severity: 'high',
          description: 'Suspicious institution name pattern',
          confidence: 0.8,
          details: `Institution contains: ${keyword}`
        });
      }
    });
    
    // Check for proper institutional formatting
    const hasProperFormat = /university|college|institute|academy|school/i.test(institution);
    if (!hasProperFormat && data.courseName) {
      indicators.push({
        type: 'institutional',
        severity: 'medium',
        description: 'Unusual institution naming pattern',
        confidence: 0.6,
        details: 'Institution name lacks common educational identifiers'
      });
    }
    
    return indicators;
  }
}

class StatisticalAnalyzer {
  static performStatisticalAnalysis(data: ExtractedCertificateData, rawText: string): StatisticalAnalysis {
    const textLength = rawText.length;
    const wordCount = rawText.split(/\s+/).length;
    const lineCount = rawText.split('\n').length;
    
    return {
      textDensity: wordCount / Math.max(lineCount, 1),
      formatConsistency: this.calculateFormatConsistency(rawText),
      languagePatterns: this.analyzeLanguagePatterns(rawText),
      structuralIntegrity: this.calculateStructuralIntegrity(data)
    };
  }
  
  private static calculateFormatConsistency(text: string): number {
    // Analyze text formatting consistency
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    const formatPatterns = lines.map(line => ({
      hasCapitalization: /^[A-Z]/.test(line.trim()),
      hasProperSpacing: !/\s{2,}/.test(line),
      hasSpecialChars: /[!@#$%^&*()_+=\[\]{}|;':",./<>?]/.test(line)
    }));
    
    const consistency = formatPatterns.reduce((acc, pattern) => {
      return acc + (pattern.hasCapitalization ? 0.3 : 0) +
                   (pattern.hasProperSpacing ? 0.4 : 0) +
                   (pattern.hasSpecialChars ? 0.3 : 0);
    }, 0) / formatPatterns.length;
    
    return Math.min(consistency, 1);
  }
  
  private static analyzeLanguagePatterns(text: string): number {
    // Analyze language consistency and patterns
    const words = text.toLowerCase().split(/\s+/);
    const uniqueWords = new Set(words);
    const lexicalDiversity = uniqueWords.size / words.length;
    
    // Check for repeated phrases (possible template indicators)
    const phrases = text.match(/\b\w+\s+\w+\b/g) || [];
    const uniquePhrases = new Set(phrases);
    const phraseRepetition = 1 - (uniquePhrases.size / phrases.length);
    
    return Math.max(0, lexicalDiversity - phraseRepetition);
  }
  
  private static calculateStructuralIntegrity(data: ExtractedCertificateData): number {
    let score = 0;
    const fields = ['studentName', 'courseName', 'institutionName', 'issueDate'];
    
    fields.forEach(field => {
      const value = data[field as keyof ExtractedCertificateData];
      if (value && typeof value === 'string' && value.trim().length > 0) {
        score += 0.25;
      }
    });
    
    return score;
  }
}

export class FraudDetectionService {
  static async analyzeCertificate(
    data: ExtractedCertificateData,
    rawText: string,
    imageData?: string
  ): Promise<FraudAnalysisResult> {
    const startTime = Date.now();
    const indicators: FraudIndicator[] = [];
    const authenticityMarkers: AuthenticityMarker[] = [];
    
    // Perform various analyses
    indicators.push(...FormatValidator.validateFormat(data));
    indicators.push(...ContentAnalyzer.analyzeContent(data, rawText));
    indicators.push(...InstitutionValidator.validateInstitution(data));
    
    // Statistical analysis
    const stats = StatisticalAnalyzer.performStatisticalAnalysis(data, rawText);
    
    // Analyze authenticity markers
    authenticityMarkers.push(...this.detectAuthenticityMarkers(rawText, imageData));
    
    // Calculate overall score
    const overallScore = this.calculateOverallScore(indicators, authenticityMarkers, stats);
    const riskLevel = this.determineRiskLevel(overallScore);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(indicators, overallScore);
    
    const processingTime = Date.now() - startTime;
    
    return {
      overallScore,
      riskLevel,
      indicators,
      authenticityMarkers,
      recommendations,
      analysisTimestamp: new Date(),
      processingTime
    };
  }
  
  private static detectAuthenticityMarkers(rawText: string, imageData?: string): AuthenticityMarker[] {
    const markers: AuthenticityMarker[] = [];
    
    // Text-based authenticity markers
    const sealKeywords = /seal|stamp|official|emblem/gi;
    markers.push({
      type: 'seal',
      present: sealKeywords.test(rawText),
      confidence: sealKeywords.test(rawText) ? 0.7 : 0,
      description: 'Official seal or stamp reference'
    });
    
    const signatureKeywords = /signature|signed|authorized|director|registrar/gi;
    markers.push({
      type: 'signature',
      present: signatureKeywords.test(rawText),
      confidence: signatureKeywords.test(rawText) ? 0.8 : 0,
      description: 'Authorized signature reference'
    });
    
    const formatMarkers = /certificate|diploma|awarded|conferred|granted/gi;
    markers.push({
      type: 'format',
      present: formatMarkers.test(rawText),
      confidence: formatMarkers.test(rawText) ? 0.6 : 0,
      description: 'Standard certificate language'
    });
    
    // Institution markers
    const institutionMarkers = /accredited|recognized|licensed|chartered/gi;
    markers.push({
      type: 'institution',
      present: institutionMarkers.test(rawText),
      confidence: institutionMarkers.test(rawText) ? 0.75 : 0,
      description: 'Institutional credibility markers'
    });
    
    return markers;
  }
  
  private static calculateOverallScore(
    indicators: FraudIndicator[],
    markers: AuthenticityMarker[],
    stats: StatisticalAnalysis
  ): number {
    let score = 100; // Start with perfect score
    
    // Deduct points for fraud indicators
    indicators.forEach(indicator => {
      const severity = indicator.severity;
      const confidence = indicator.confidence;
      
      const severityWeight = {
        'low': 5,
        'medium': 15,
        'high': 25,
        'critical': 40
      };
      
      score -= severityWeight[severity] * confidence;
    });
    
    // Add points for authenticity markers
    const authenticityBonus = markers.reduce((total, marker) => {
      return total + (marker.present ? marker.confidence * 10 : 0);
    }, 0);
    
    score += authenticityBonus * 0.3; // 30% weight for authenticity markers
    
    // Statistical integrity bonus
    const statsScore = (stats.textDensity * 0.2 + 
                       stats.formatConsistency * 0.3 + 
                       stats.languagePatterns * 0.3 + 
                       stats.structuralIntegrity * 0.2) * 20;
    
    score += statsScore * 0.2; // 20% weight for statistical analysis
    
    return Math.max(0, Math.min(100, score));
  }
  
  private static determineRiskLevel(score: number): 'very-low' | 'low' | 'medium' | 'high' | 'very-high' {
    if (score >= 90) return 'very-low';
    if (score >= 75) return 'low';
    if (score >= 60) return 'medium';
    if (score >= 40) return 'high';
    return 'very-high';
  }
  
  private static generateRecommendations(indicators: FraudIndicator[], score: number): string[] {
    const recommendations: string[] = [];
    
    if (score < 60) {
      recommendations.push('Manual verification strongly recommended');
      recommendations.push('Contact issuing institution directly');
    }
    
    if (indicators.some(i => i.type === 'temporal')) {
      recommendations.push('Verify certificate dates with institution records');
    }
    
    if (indicators.some(i => i.type === 'institutional')) {
      recommendations.push('Confirm institution accreditation status');
    }
    
    if (indicators.some(i => i.severity === 'critical')) {
      recommendations.push('Certificate shows critical fraud indicators - reject verification');
    }
    
    if (score > 80) {
      recommendations.push('Certificate appears authentic with high confidence');
    }
    
    if (indicators.some(i => i.type === 'content')) {
      recommendations.push('Review certificate content for suspicious patterns');
    }
    
    return recommendations;
  }
}