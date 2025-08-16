import { z } from 'zod';

// Core assessment schemas
export const DigitalAssetMaturitySchema = z.object({
  contentCompleteness: z.number().min(0).max(100),
  formatQuality: z.number().min(0).max(100),
  ipDocumentation: z.number().min(0).max(100),
  metadataQuality: z.number().min(0).max(100),
  versionControl: z.number().min(0).max(100)
});

export const AudienceSizeSchema = z.object({
  marketSize: z.number().min(0).max(100),
  engagementRates: z.number().min(0).max(100),
  targetMarketDefinition: z.number().min(0).max(100),
  competitiveLandscape: z.number().min(0).max(100),
  marketValidation: z.number().min(0).max(100)
});

export const ImplementationCapabilitySchema = z.object({
  resourceAvailability: z.number().min(0).max(100),
  timelineRealism: z.number().min(0).max(100),
  skillGaps: z.number().min(0).max(100),
  technicalInfrastructure: z.number().min(0).max(100),
  stakeholderAlignment: z.number().min(0).max(100)
});

// Opportunity input schema
export const OpportunitySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  digitalAssets: DigitalAssetMaturitySchema,
  audience: AudienceSizeSchema,
  implementation: ImplementationCapabilitySchema,
  weights: z.object({
    digitalAssetMaturity: z.number().min(0).max(1).default(0.4),
    audienceSize: z.number().min(0).max(1).default(0.3),
    implementationCapability: z.number().min(0).max(1).default(0.3)
  }).optional()
});

// Score breakdown schema
export const ScoreBreakdownSchema = z.object({
  digitalAssetMaturity: z.object({
    overall: z.number().min(0).max(100),
    breakdown: DigitalAssetMaturitySchema,
    weight: z.number()
  }),
  audienceSize: z.object({
    overall: z.number().min(0).max(100),
    breakdown: AudienceSizeSchema,
    weight: z.number()
  }),
  implementationCapability: z.object({
    overall: z.number().min(0).max(100),
    breakdown: ImplementationCapabilitySchema,
    weight: z.number()
  }),
  overallScore: z.number().min(0).max(100),
  readinessStage: z.enum(['exploring', 'preparing', 'ready', 'negotiating'])
});

// Result schema
export const ReadinessScoreResultSchema = z.object({
  opportunityId: z.string(),
  opportunityTitle: z.string(),
  assessmentDate: z.string(),
  scores: ScoreBreakdownSchema,
  recommendations: z.array(z.string()),
  nextSteps: z.array(z.string()),
  riskFactors: z.array(z.string())
});

// Type exports
export type DigitalAssetMaturity = z.infer<typeof DigitalAssetMaturitySchema>;
export type AudienceSize = z.infer<typeof AudienceSizeSchema>;
export type ImplementationCapability = z.infer<typeof ImplementationCapabilitySchema>;
export type Opportunity = z.infer<typeof OpportunitySchema>;
export type ScoreBreakdown = z.infer<typeof ScoreBreakdownSchema>;
export type ReadinessScoreResult = z.infer<typeof ReadinessScoreResultSchema>;
export type ReadinessStage = 'exploring' | 'preparing' | 'ready' | 'negotiating';

// Assessment criteria weights for sub-dimensions
export const ASSESSMENT_WEIGHTS = {
  digitalAssetMaturity: {
    contentCompleteness: 0.3,
    formatQuality: 0.25,
    ipDocumentation: 0.25,
    metadataQuality: 0.1,
    versionControl: 0.1
  },
  audienceSize: {
    marketSize: 0.25,
    engagementRates: 0.2,
    targetMarketDefinition: 0.2,
    competitiveLandscape: 0.2,
    marketValidation: 0.15
  },
  implementationCapability: {
    resourceAvailability: 0.25,
    timelineRealism: 0.2,
    skillGaps: 0.2,
    technicalInfrastructure: 0.2,
    stakeholderAlignment: 0.15
  }
} as const;

// Readiness stage thresholds
export const READINESS_THRESHOLDS = {
  exploring: { min: 0, max: 30 },
  preparing: { min: 31, max: 60 },
  ready: { min: 61, max: 85 },
  negotiating: { min: 86, max: 100 }
} as const;
