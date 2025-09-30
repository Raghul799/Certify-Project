// Intelligent OCR Analysis System
// Advanced text analysis with AI-powered content categorization

export interface CertificateContext {
  format: 'academic' | 'professional' | 'participation' | 'achievement' | 'completion';
  layout: 'formal' | 'modern' | 'simple' | 'decorative';
  primaryPurpose: 'degree' | 'course' | 'event' | 'skill' | 'participation';
}

export interface ContextualField {
  content: string;
  confidence: number;
  context: string[];
  position: 'header' | 'center' | 'footer' | 'left' | 'right';
  neighbors: string[];
}

export interface IntelligentExtractionResult {
  studentName: ContextualField | null;
  eventName: ContextualField | null;
  institutionName: ContextualField | null;
  courseName: ContextualField | null;
  degreeType: ContextualField | null;
  dates: ContextualField[];
  certificateContext: CertificateContext;
  confidence: number;
  reasoning: string[];
}

// AI-powered text classification system
export class IntelligentTextClassifier {
  
  // Comprehensive name classification patterns
  private static readonly NAME_PATTERNS = {
    personal: {
      keywords: ['awarded to', 'presented to', 'this certifies that', 'hereby certify that', 'recipient', 'student'],
      indicators: ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Prof.'],
      structure: /^[A-Z][a-z]+(?:\s+[A-Z][a-z]*\.?)*(?:\s+[A-Z][a-z]+)*$/,
      commonPersonalNames: ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Jennifer'],
      contextClues: ['student', 'candidate', 'participant', 'recipient', 'graduate']
    },
    event: {
      keywords: ['hackathon', 'competition', 'contest', 'conference', 'summit', 'workshop', 'seminar', 'symposium', 'festival'],
      indicators: ['2024', '2023', '2025', 'annual', 'international', 'national', 'global'],
      structure: /^[A-Z][a-z]*(?:\s+[A-Z][a-z]*)*\s+(?:Hackathon|Competition|Contest|Conference|Summit|Workshop|Seminar|Event|Festival|Championship)/i,
      contextClues: ['organized by', 'hosted by', 'sponsored by', 'held at', 'conducted by']
    },
    institution: {
      keywords: ['university', 'college', 'institute', 'school', 'academy', 'foundation', 'organization', 'company'],
      indicators: ['of', 'for', 'at'],
      structure: /^[A-Z][a-z]*(?:\s+[A-Z][a-z]*)*\s+(?:University|College|Institute|School|Academy|Foundation|Organization|Company|Corporation)/i,
      contextClues: ['department', 'faculty', 'established', 'founded', 'accredited']
    },
    course: {
      keywords: ['course', 'program', 'training', 'certification', 'specialization', 'track', 'stream'],
      indicators: ['in', 'on', 'for'],
      structure: /^(?:Course|Program|Training|Certification)\s+(?:in|on|for)\s+[A-Z][a-z]+/i,
      contextClues: ['completion', 'curriculum', 'modules', 'duration', 'hours']
    }
  };

  // Event/competition specific patterns
  private static readonly EVENT_INDICATORS = [
    'hackathon', 'datathon', 'marathon', 'competition', 'contest', 'challenge',
    'conference', 'summit', 'symposium', 'workshop', 'seminar', 'bootcamp',
    'championship', 'tournament', 'festival', 'expo', 'fair', 'showcase'
  ];

  // Technology/company names that are often mistaken for person names
  private static readonly TECH_ENTITIES = [
    'Adobe', 'Microsoft', 'Google', 'Amazon', 'Facebook', 'Apple', 'Netflix',
    'Tesla', 'Intel', 'Oracle', 'Salesforce', 'IBM', 'Cisco', 'SAP'
  ];

  // Analyze text context to determine certificate type
  static analyzeCertificateContext(text: string): CertificateContext {
    const lowerText = text.toLowerCase();
    
    // Determine certificate format
    let format: CertificateContext['format'] = 'professional';
    if (lowerText.includes('degree') || lowerText.includes('bachelor') || lowerText.includes('master') || lowerText.includes('phd')) {
      format = 'academic';
    } else if (lowerText.includes('participation') || lowerText.includes('attended')) {
      format = 'participation';
    } else if (lowerText.includes('achievement') || lowerText.includes('winner') || lowerText.includes('award')) {
      format = 'achievement';
    } else if (lowerText.includes('completion') || lowerText.includes('completed')) {
      format = 'completion';
    }

    // Determine primary purpose
    let primaryPurpose: CertificateContext['primaryPurpose'] = 'skill';
    if (this.EVENT_INDICATORS.some(indicator => lowerText.includes(indicator))) {
      primaryPurpose = 'event';
    } else if (lowerText.includes('degree')) {
      primaryPurpose = 'degree';
    } else if (lowerText.includes('course') || lowerText.includes('training')) {
      primaryPurpose = 'course';
    } else if (lowerText.includes('participation')) {
      primaryPurpose = 'participation';
    }

    return {
      format,
      layout: 'modern', // Default, could be enhanced with visual analysis
      primaryPurpose
    };
  }

  // Classify text segments based on context and patterns
  static classifyTextSegment(
    text: string, 
    allText: string, 
    position: { x: number, y: number, width: number, height: number },
    neighbors: string[]
  ): { type: 'personal_name' | 'event_name' | 'institution' | 'course' | 'other', confidence: number, reasoning: string[] } {
    
    const reasoning: string[] = [];
    let scores = {
      personal_name: 0,
      event_name: 0,
      institution: 0,
      course: 0,
      other: 0
    };

    // Check for event patterns
    const eventScore = this.calculateEventScore(text, allText, neighbors, reasoning);
    scores.event_name = eventScore;

    // Check for personal name patterns  
    const personalScore = this.calculatePersonalNameScore(text, allText, neighbors, reasoning);
    scores.personal_name = personalScore;

    // Check for institution patterns
    const institutionScore = this.calculateInstitutionScore(text, allText, neighbors, reasoning);
    scores.institution = institutionScore;

    // Check for course patterns
    const courseScore = this.calculateCourseScore(text, allText, neighbors, reasoning);
    scores.course = courseScore;

    // Find the highest scoring classification
    const maxScore = Math.max(...Object.values(scores));
    const bestType = Object.entries(scores).find(([_, score]) => score === maxScore)?.[0] as keyof typeof scores;

    return {
      type: bestType || 'other',
      confidence: maxScore,
      reasoning
    };
  }

  // Calculate likelihood that text is an event name
  private static calculateEventScore(text: string, context: string, neighbors: string[], reasoning: string[]): number {
    let score = 0;
    const lowerText = text.toLowerCase();
    const lowerContext = context.toLowerCase();

    // SUPER STRONG event indicators - almost guaranteed to be events
    const superStrongIndicators = ['hackathon', 'datathon', 'code fest', 'tech fest', 'coding competition'];
    for (const indicator of superStrongIndicators) {
      if (lowerText.includes(indicator)) {
        score += 70;
        reasoning.push(`🎯 SUPER STRONG event indicator: "${indicator}"`);
      }
    }

    // Strong event indicators
    for (const indicator of this.EVENT_INDICATORS) {
      if (lowerText.includes(indicator)) {
        score += 45;
        reasoning.push(`🏆 Strong event indicator: "${indicator}"`);
      }
    }

    // Company + event pattern (like "Adobe India Hackathon") - VERY STRONG
    for (const company of this.TECH_ENTITIES) {
      if (lowerText.includes(company.toLowerCase())) {
        // If it has company name, check for event words
        const hasEventWord = this.EVENT_INDICATORS.some(event => lowerText.includes(event));
        if (hasEventWord) {
          score += 60;
          reasoning.push(`🚀 COMPANY + EVENT pattern: ${company} + event word`);
        }
        
        // Geographic pattern with company
        if (/(india|global|international|national|regional|world)\s/i.test(text)) {
          score += 30;
          reasoning.push(`🌍 Geographic + company pattern detected`);
        }
      }
    }

    // Multi-word tech event patterns
    const techEventPatterns = [
      /\b(adobe|google|microsoft|facebook|amazon|netflix|tesla)\s+(india|global|world|international)?\s*(hackathon|competition|challenge|contest|summit|conference)\b/i,
      /\b(international|national|global|world)\s+(hackathon|coding|tech|innovation)\s+(competition|challenge|fest|summit)\b/i
    ];
    
    for (const pattern of techEventPatterns) {
      if (pattern.test(text)) {
        score += 65;
        reasoning.push(`🎯 Tech event pattern matched: ${pattern.source}`);
      }
    }

    // Year indicators (events often have years)
    const yearPattern = /\b20(19|2[0-9]|3[0-5])\b/;
    if (yearPattern.test(text)) {
      score += 20;
      reasoning.push(`📅 Year indicator found`);
    }

    // Event context clues in surrounding text
    const eventContexts = ['organized by', 'hosted by', 'sponsored by', 'conducted by', 'presents', 'participation in', 'certificate of participation'];
    for (const contextClue of eventContexts) {
      if (lowerContext.includes(contextClue)) {
        score += 25;
        reasoning.push(`📋 Event context clue: "${contextClue}"`);
      }
    }

    // Ordinal numbers (1st, 2nd, 3rd Annual, etc.)
    if (/\b(\d+)(st|nd|rd|th)\s+(annual|international|national)\b/i.test(text)) {
      score += 30;
      reasoning.push(`🏆 Ordinal event pattern (1st Annual, etc.)`);
    }

    // Length and structure analysis for events
    const words = text.split(/\s+/);
    if (words.length >= 2 && words.length <= 6) {
      score += 15;
      reasoning.push(`📏 Appropriate event name length (${words.length} words)`);
    }

    // Penalty for personal name indicators
    const personalIndicators = ['mr.', 'ms.', 'mrs.', 'dr.', 'prof.'];
    for (const indicator of personalIndicators) {
      if (lowerText.includes(indicator)) {
        score -= 50;
        reasoning.push(`❌ Personal honorific penalty: "${indicator}"`);
      }
    }

    return Math.min(score, 100);
  }

  // Calculate likelihood that text is a personal name
  private static calculatePersonalNameScore(text: string, context: string, neighbors: string[], reasoning: string[]): number {
    let score = 0;
    const words = text.split(/\s+/);
    const lowerContext = context.toLowerCase();
    const lowerText = text.toLowerCase();

    // STRONG personal name context indicators
    const strongPersonalContexts = [
      'awarded to', 'presented to', 'this certifies that', 'hereby certify that', 
      'recipient:', 'student:', 'candidate:', 'graduate:', 'participant:'
    ];
    for (const contextClue of strongPersonalContexts) {
      if (lowerContext.includes(contextClue)) {
        score += 40;
        reasoning.push(`👤 Strong personal context: "${contextClue}"`);
      }
    }

    // Check for honorifics (very strong indicator)
    const honorifics = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Prof.'];
    for (const honorific of honorifics) {
      if (text.includes(honorific)) {
        score += 35;
        reasoning.push(`🎩 Honorific found: ${honorific}`);
      }
    }

    // Personal name structure analysis (2-4 words, proper case)
    if (words.length >= 2 && words.length <= 4) {
      const allProperCase = words.every(word => /^[A-Z][a-z]+$/.test(word));
      if (allProperCase) {
        score += 25;
        reasoning.push(`✅ Proper name structure (${words.length} properly capitalized words)`);
      }
    }

    // MAJOR penalties for obvious non-personal names
    const majorExclusions = [
      ...this.EVENT_INDICATORS,
      ...this.TECH_ENTITIES.map(e => e.toLowerCase()),
      'university', 'college', 'institute', 'school', 'academy',
      'india', 'global', 'international', 'national', 'world'
    ];

    for (const exclude of majorExclusions) {
      if (lowerText.includes(exclude)) {
        score -= 60;
        reasoning.push(`❌ MAJOR penalty for non-personal term: "${exclude}"`);
      }
    }

    // Additional penalties for event-like patterns
    if (/\b(hackathon|competition|contest|conference|summit|workshop|festival)\b/i.test(text)) {
      score -= 70;
      reasoning.push(`❌ MAJOR penalty for event-like term in text`);
    }

    // Penalty for geographic terms
    if (/\b(india|usa|america|europe|asia|africa|australia|global|international|national|regional|local)\b/i.test(text)) {
      score -= 40;
      reasoning.push(`❌ Penalty for geographic term`);
    }

    // Penalty for years
    if (/\b20[12][0-9]\b/.test(text)) {
      score -= 30;
      reasoning.push(`❌ Penalty for year indicator`);
    }

    // Bonus for common personal names (but only small bonus)
    const hasCommonName = this.NAME_PATTERNS.personal.commonPersonalNames.some(name => 
      lowerText.includes(name.toLowerCase())
    );
    if (hasCommonName && score > 0) {
      score += 10;
      reasoning.push(`✅ Small bonus for common personal name`);
    }

    // Length penalty - personal names are usually 2-4 words
    if (words.length > 4) {
      score -= 20;
      reasoning.push(`❌ Length penalty: too many words for personal name (${words.length})`);
    }

    return Math.max(0, Math.min(score, 100));
  }

  // Calculate likelihood that text is an institution name
  private static calculateInstitutionScore(text: string, context: string, neighbors: string[], reasoning: string[]): number {
    let score = 0;
    const lowerText = text.toLowerCase();

    // Institution keywords
    const institutionWords = ['university', 'college', 'institute', 'school', 'academy', 'foundation'];
    for (const word of institutionWords) {
      if (lowerText.includes(word)) {
        score += 35;
        reasoning.push(`Contains institution keyword: "${word}"`);
      }
    }

    // Department indicators
    if (lowerText.includes('department') || lowerText.includes('faculty') || lowerText.includes('school of')) {
      score += 25;
      reasoning.push(`Contains department indicator`);
    }

    return Math.min(score, 100);
  }

  // Calculate likelihood that text is a course name
  private static calculateCourseScore(text: string, context: string, neighbors: string[], reasoning: string[]): number {
    let score = 0;
    const lowerText = text.toLowerCase();
    const lowerContext = context.toLowerCase();

    // Course keywords
    const courseWords = ['course', 'program', 'training', 'certification', 'specialization'];
    for (const word of courseWords) {
      if (lowerText.includes(word)) {
        score += 30;
        reasoning.push(`Contains course keyword: "${word}"`);
      }
    }

    // Subject areas
    const subjects = ['engineering', 'computer science', 'business', 'management', 'design', 'marketing', 'development'];
    for (const subject of subjects) {
      if (lowerText.includes(subject)) {
        score += 20;
        reasoning.push(`Contains subject area: "${subject}"`);
      }
    }

    return Math.min(score, 100);
  }

  // Main intelligent extraction function
  static extractIntelligently(text: string, ocrWords: any[]): IntelligentExtractionResult {
    const context = this.analyzeCertificateContext(text);
    const reasoning: string[] = [];
    
    console.log('🔍 Starting intelligent analysis of text:', text.substring(0, 100) + '...');
    
    // Split text into meaningful segments
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    const candidates: Array<{
      text: string;
      classification: ReturnType<typeof this.classifyTextSegment>;
      position: number;
    }> = [];

    // Analyze each line
    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      if (trimmedLine.length > 2) {
        const neighbors = [
          lines[index - 1]?.trim() || '',
          lines[index + 1]?.trim() || ''
        ].filter(Boolean);

        const classification = this.classifyTextSegment(
          trimmedLine, 
          text, 
          { x: 0, y: index, width: 100, height: 1 },
          neighbors
        );

        candidates.push({
          text: trimmedLine,
          classification,
          position: index
        });

        console.log(`📊 Line "${trimmedLine}" classified as:`, classification.type, `(${classification.confidence}%)`);
      }
    });

    // Apply advanced rules for better accuracy
    this.applyAdvancedClassificationRules(candidates, text, reasoning);

    // Extract best candidates for each field
    const studentName = this.findBestCandidate(candidates, 'personal_name');
    const eventName = this.findBestCandidate(candidates, 'event_name');
    const institutionName = this.findBestCandidate(candidates, 'institution');
    const courseName = this.findBestCandidate(candidates, 'course');

    console.log('🎯 Final results:');
    console.log('  Student:', studentName?.content);
    console.log('  Event:', eventName?.content);
    console.log('  Institution:', institutionName?.content);
    console.log('  Course:', courseName?.content);

    // Calculate overall confidence
    const confidences = [studentName, eventName, institutionName, courseName]
      .filter(Boolean)
      .map(item => item!.confidence);
    
    const overallConfidence = confidences.length > 0 ? 
      confidences.reduce((sum, conf) => sum + conf, 0) / confidences.length : 0;

    // Compile reasoning
    reasoning.push(`Analyzed ${candidates.length} text segments from certificate`);
    candidates.forEach(candidate => {
      if (candidate.classification.confidence > 20) {
        reasoning.push(`"${candidate.text}" → ${candidate.classification.type} (${candidate.classification.confidence}%)`);
        reasoning.push(...candidate.classification.reasoning.map(r => `  └ ${r}`));
      }
    });

    return {
      studentName,
      eventName,
      institutionName,
      courseName,
      degreeType: null, // Could be enhanced
      dates: [], // Could be enhanced
      certificateContext: context,
      confidence: overallConfidence,
      reasoning
    };
  }

  // Apply advanced rules to improve classification accuracy
  private static applyAdvancedClassificationRules(
    candidates: Array<{
      text: string;
      classification: ReturnType<typeof this.classifyTextSegment>;
      position: number;
    }>,
    fullText: string,
    reasoning: string[]
  ): void {
    
    // Rule 1: If something contains company + event indicator, force it to be event
    for (const candidate of candidates) {
      const hasCompany = this.TECH_ENTITIES.some(company => 
        candidate.text.toLowerCase().includes(company.toLowerCase())
      );
      const hasEventWord = this.EVENT_INDICATORS.some(event => 
        candidate.text.toLowerCase().includes(event)
      );
      
      if (hasCompany && hasEventWord) {
        candidate.classification.type = 'event_name';
        candidate.classification.confidence = Math.max(candidate.classification.confidence, 85);
        reasoning.push(`🔧 Applied rule: "${candidate.text}" forced to event_name due to company+event pattern`);
      }
    }

    // Rule 2: If something is in a "presented to" or "awarded to" context, likely personal name
    const personalContextPattern = /(presented\s+to|awarded\s+to|this\s+certifies\s+that|hereby\s+certify\s+that)\s+(.+?)(?:\n|for|in|has)/gi;
    let match;
    while ((match = personalContextPattern.exec(fullText)) !== null) {
      const possibleName = match[2].trim();
      const candidate = candidates.find(c => c.text.includes(possibleName) || possibleName.includes(c.text));
      if (candidate && candidate.classification.type !== 'personal_name') {
        candidate.classification.type = 'personal_name';
        candidate.classification.confidence = Math.max(candidate.classification.confidence, 75);
        reasoning.push(`🔧 Applied rule: "${candidate.text}" forced to personal_name due to award context`);
      }
    }

    // Rule 3: Institute/University patterns
    for (const candidate of candidates) {
      const institutionWords = ['university', 'college', 'institute', 'school', 'academy'];
      const hasInstitutionWord = institutionWords.some(word => 
        candidate.text.toLowerCase().includes(word)
      );
      
      if (hasInstitutionWord && candidate.classification.type !== 'institution') {
        candidate.classification.type = 'institution';
        candidate.classification.confidence = Math.max(candidate.classification.confidence, 80);
        reasoning.push(`🔧 Applied rule: "${candidate.text}" forced to institution due to institutional keyword`);
      }
    }

    // Rule 4: Exclude obvious tech companies from being personal names
    for (const candidate of candidates) {
      if (candidate.classification.type === 'personal_name') {
        const containsTechCompany = this.TECH_ENTITIES.some(company => 
          candidate.text.toLowerCase().includes(company.toLowerCase())
        );
        if (containsTechCompany) {
          // Re-classify based on content
          const hasEventWord = this.EVENT_INDICATORS.some(event => 
            candidate.text.toLowerCase().includes(event)
          );
          if (hasEventWord) {
            candidate.classification.type = 'event_name';
            candidate.classification.confidence = 85;
            reasoning.push(`🔧 Applied rule: "${candidate.text}" changed from personal_name to event_name (tech company detected)`);
          }
        }
      }
    }
  }

  private static findBestCandidate(
    candidates: Array<{
      text: string;
      classification: ReturnType<typeof this.classifyTextSegment>;
      position: number;
    }>, 
    targetType: string
  ): ContextualField | null {
    const typeCandidates = candidates
      .filter(c => c.classification.type === targetType && c.classification.confidence > 20)
      .sort((a, b) => b.classification.confidence - a.classification.confidence);

    if (typeCandidates.length === 0) return null;

    const best = typeCandidates[0];
    return {
      content: best.text,
      confidence: best.classification.confidence,
      context: best.classification.reasoning,
      position: 'center', // Could be enhanced with actual position analysis
      neighbors: []
    };
  }
}

// Enhanced OCR service that uses intelligent classification
export class EnhancedOCRService {
  static async extractCertificateDataIntelligently(ocrResult: any): Promise<IntelligentExtractionResult> {
    return IntelligentTextClassifier.extractIntelligently(ocrResult.text, ocrResult.words || []);
  }
}