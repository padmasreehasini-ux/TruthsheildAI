export type PageId =
  | 'home'
  | 'news'
  | 'scam'
  | 'url'
  | 'how-it-works'
  | 'safety-tips'
  | 'about'
  | 'contact';

export type VerificationMode = 'auto' | 'news' | 'scam' | 'url';

export type VerdictLevel = 'GREEN' | 'YELLOW' | 'RED';

export type ConfidenceLevel = 'Low' | 'Moderate' | 'High';

export interface SuspiciousPhrase {
  phrase: string;
  reason: string;
}

export interface EvidencePoint {
  type: 'supports_genuine' | 'needs_verification' | 'red_flag';
  detail: string;
}

export interface ScamIndicator {
  id: string;
  label: string;
  detected: boolean;
  note: string;
}

export interface GroundingSource {
  url: string;
  title: string;
}

export interface UrlSignal {
  label: string;
  status: 'safe' | 'caution' | 'warning';
  detail: string;
}

export interface UrlInspection {
  rawUrl: string;
  hostname: string;
  protocol: string;
  isHttps: boolean;
  riskHint: 'low' | 'moderate' | 'high';
  signals: UrlSignal[];
}

export interface VerificationResult {
  id: string;
  timestamp: string;
  mode: VerificationMode;
  isDemo: boolean;
  demoLabel?: string;
  hadImage: boolean;
  inputPreview: string;
  verdict: VerdictLevel;
  verdictLabel: string;
  contentCategory: string;
  assessmentType: string;
  confidenceLevel: ConfidenceLevel;
  confidenceExplanation: string;
  uncertaintyNote: string;
  summary: string;
  detailedExplanation: string;
  suspiciousPhrases: SuspiciousPhrase[];
  scamTechniques: string[];
  evidencePoints: EvidencePoint[];
  recommendedSteps: string[];
  scamIndicators: ScamIndicator[];
  groundingSources: GroundingSource[];
  liveSearchAttempted: boolean;
  liveSearchPerformed: boolean;
  searchStatusNote: string;
  urlInspections: UrlInspection[];
  extractedTextFromImage?: string;
}

export interface DemoSample {
  id: string;
  mode: VerificationMode;
  title: string;
  category: string;
  snippet: string;
  result: VerificationResult;
}

export interface ReportEntry {
  id: string;
  createdAt: string;
  category: string;
  verdictAtReport?: VerdictLevel;
  summary: string;
  notes: string;
  sourcePreview: string;
}
