// AI-Powered Smart Suggestions Panel Types
// Comprehensive type definitions for Aurora's intelligent co-pilot system

export type SuggestionCategory = 'copy' | 'design' | 'pricing';
export type SuggestionPriority = 'low' | 'medium' | 'high' | 'critical';
export type SuggestionStatus = 'pending' | 'applied' | 'rejected' | 'previewed';
export type SuggestionImpact = 'minor' | 'moderate' | 'major' | 'transformative';
export type UserAction = 'accept' | 'reject' | 'preview' | 'modify';

// Base suggestion interface
export interface SmartSuggestion {
  id: string;
  category: SuggestionCategory;
  priority: SuggestionPriority;
  impact: SuggestionImpact;
  status: SuggestionStatus;
  title: string;
  description: string;
  reasoning: string;
  beforeText?: string;
  afterText?: string;
  beforeImage?: string;
  afterImage?: string;
  confidence: number; // 0-100
  estimatedROI?: number;
  timeToImplement: number; // minutes
  tags: string[];
  createdAt: string;
  updatedAt: string;
  appliedAt?: string;
  rejectedAt?: string;
  userFeedback?: string;
  aiModel: string;
  version: string;
}

// Copy Suggestions
export interface CopySuggestion extends SmartSuggestion {
  category: 'copy';
  elementType: 'headline' | 'subheadline' | 'body' | 'cta' | 'testimonial' | 'value-prop' | 'social-proof';
  targetAudience: string[];
  emotionalTone: 'urgent' | 'exclusive' | 'trustworthy' | 'aspirational' | 'fear-based' | 'benefit-focused';
  channelOptimization: 'email' | 'social' | 'print' | 'web' | 'presentation';
  characterCount: {
    current: number;
    suggested: number;
    optimal: number;
  };
  a_bTestVariants?: string[];
  industryLanguage: string[];
  persuasionTechniques: string[];
}

// Design Suggestions
export interface DesignSuggestion extends SmartSuggestion {
  category: 'design';
  elementType: 'layout' | 'typography' | 'spacing' | 'color' | 'visual' | 'branding' | 'accessibility';
  brandCompliance: {
    score: number;
    violations: string[];
    recommendations: string[];
  };
  accessibilityScore: {
    wcag: 'A' | 'AA' | 'AAA';
    score: number;
    issues: string[];
  };
  responsiveOptimization: {
    mobile: boolean;
    tablet: boolean;
    desktop: boolean;
  };
  printOptimization?: {
    score: number;
    issues: string[];
  };
  cssChanges?: string;
  visualHierarchy: {
    current: number;
    suggested: number;
  };
}

// Pricing Suggestions
export interface PricingSuggestion extends SmartSuggestion {
  category: 'pricing';
  elementType: 'tier' | 'model' | 'bundle' | 'urgency' | 'discount' | 'payment' | 'terms';
  financialImpact: {
    revenueIncrease: number;
    marginImprovement: number;
    conversionLift: number;
    breakEvenMonths: number;
    roiYear1: number;
    roiYear3: number;
  };
  marketIntelligence: {
    competitorPricing: Record<string, number>;
    industryBenchmark: number;
    marketPosition: 'premium' | 'competitive' | 'budget';
    demandElasticity: number;
  };
  riskAssessment: {
    score: number;
    factors: string[];
    mitigation: string[];
  };
  implementationComplexity: 'low' | 'medium' | 'high';
  legalCompliance: {
    score: number;
    issues: string[];
    recommendations: string[];
  };
}

// AI Learning & Personalization
export interface UserPreferences {
  userId: string;
  industry: string;
  targetAudience: string[];
  preferredTone: string;
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  suggestionFrequency: 'minimal' | 'moderate' | 'aggressive';
  learningRate: number; // 0-1
  lastUpdated: string;
}

export interface SuggestionPerformance {
  suggestionId: string;
  category: SuggestionCategory;
  acceptanceRate: number;
  averageROI: number;
  userSatisfaction: number;
  implementationSuccess: number;
  totalApplications: number;
  totalRejections: number;
  feedbackScore: number;
}

export interface AITrainingData {
  suggestionId: string;
  userAction: UserAction;
  feedback: string;
  outcome: 'positive' | 'negative' | 'neutral';
  context: Record<string, any>;
  timestamp: string;
}

// Panel State & Configuration
export interface SmartSuggestionsPanelState {
  isOpen: boolean;
  isCollapsed: boolean;
  activeCategory: SuggestionCategory | 'all';
  showUnappliedOnly: boolean;
  sortBy: 'priority' | 'impact' | 'confidence' | 'roi' | 'time';
  sortOrder: 'asc' | 'desc';
  filterTags: string[];
  searchQuery: string;
  batchSelection: string[];
  showHistory: boolean;
  showPreview: boolean;
  autoRefresh: boolean;
  voiceCommandsEnabled: boolean;
}

// Voice Command Interface
export interface VoiceCommand {
  command: string;
  action: string;
  parameters: Record<string, any>;
  confidence: number;
  timestamp: string;
}

// Batch Operations
export interface BatchOperation {
  operation: 'accept' | 'reject' | 'preview' | 'modify';
  suggestionIds: string[];
  modifications?: Record<string, any>;
  timestamp: string;
  userId: string;
}

// Suggestion History & Analytics
export interface SuggestionHistory {
  suggestionId: string;
  action: UserAction;
  timestamp: string;
  userId: string;
  context: Record<string, any>;
  outcome?: 'success' | 'failure' | 'partial';
  feedback?: string;
}

export interface SuggestionAnalytics {
  totalSuggestions: number;
  appliedSuggestions: number;
  rejectedSuggestions: number;
  averageAcceptanceRate: number;
  categoryBreakdown: Record<SuggestionCategory, {
    total: number;
    applied: number;
    rejected: number;
    rate: number;
  }>;
  impactBreakdown: Record<SuggestionImpact, {
    total: number;
    applied: number;
    rejected: number;
    rate: number;
  }>;
  roiImprovement: number;
  timeSaved: number;
  userSatisfaction: number;
  learningProgress: number;
}

// Context & Intelligence
export interface DocumentContext {
  documentId: string;
  documentType: 'proposal' | 'presentation' | 'email' | 'webpage' | 'brochure';
  industry: string;
  targetAudience: string[];
  currentStage: 'draft' | 'review' | 'final' | 'presented';
  previousVersions: string[];
  competitorAnalysis: Record<string, any>;
  marketConditions: Record<string, any>;
  userGoals: string[];
  constraints: string[];
}

export interface CompetitiveIntelligence {
  competitors: Array<{
    name: string;
    pricing: Record<string, number>;
    positioning: string;
    strengths: string[];
    weaknesses: string[];
    marketShare: number;
  }>;
  industryTrends: Array<{
    trend: string;
    impact: 'positive' | 'negative' | 'neutral';
    confidence: number;
    timeframe: string;
  }>;
  marketOpportunities: Array<{
    opportunity: string;
    potential: number;
    timeframe: string;
    requirements: string[];
  }>;
}

// Micro-interactions & UX
export interface VisualFeedback {
  type: 'glow' | 'pulse' | 'slide' | 'fade';
  color: string;
  duration: number;
  intensity: 'subtle' | 'moderate' | 'prominent';
}

export interface UndoAction {
  action: 'undo' | 'redo';
  suggestionId: string;
  previousState: any;
  timestamp: string;
  expiresAt: string;
}

export interface SuccessCelebration {
  type: 'suggestion' | 'milestone' | 'achievement';
  message: string;
  animation: string;
  duration: number;
  sound?: string;
}

// Refinement Cycle Management
export interface RefinementCycle {
  cycleId: string;
  documentId: string;
  currentIteration: number;
  maxIterations: number;
  suggestionsApplied: string[];
  suggestionsRejected: string[];
  improvementScore: number;
  plateauDetected: boolean;
  stoppingCriteria: string[];
  createdAt: string;
  lastUpdated: string;
}

// Performance & Monitoring
export interface SuggestionMetrics {
  processingTime: number;
  accuracy: number;
  relevance: number;
  userEngagement: number;
  systemPerformance: number;
  errorRate: number;
  latency: number;
}

export interface AIPerformance {
  modelVersion: string;
  trainingDataSize: number;
  lastTrainingDate: string;
  accuracyMetrics: Record<string, number>;
  biasDetection: {
    detected: boolean;
    factors: string[];
    mitigation: string[];
  };
  ethicalCompliance: {
    score: number;
    issues: string[];
    recommendations: string[];
  };
}
