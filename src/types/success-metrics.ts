import { z } from 'zod';

// Core success story schemas
export const SuccessStorySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  industry: z.string(),
  businessSize: z.enum(['startup', 'small', 'medium', 'enterprise']),
  audienceType: z.enum(['entrepreneurs', 'executives', 'managers', 'professionals', 'students']),
  metrics: z.object({
    revenueGrowth: z.number().optional(),
    timeToMarket: z.string().optional(),
    customerSatisfaction: z.number().optional(),
    implementationSuccess: z.number().optional(),
    marketShare: z.number().optional()
  }),
  testimonial: z.string(),
  author: z.string(),
  company: z.string(),
  position: z.string(),
  verified: z.boolean().default(true),
  tags: z.array(z.string()),
  performanceScore: z.number().min(0).max(100).default(0)
});

// Industry benchmark schema
export const IndustryMetricsSchema = z.object({
  industry: z.string(),
  averageRevenueGrowth: z.number(),
  medianTimeToMarket: z.string(),
  customerSatisfactionBenchmark: z.number(),
  implementationSuccessRate: z.number(),
  marketSize: z.string(),
  growthRate: z.number(),
  topPerformers: z.array(z.string()),
  commonChallenges: z.array(z.string()),
  successFactors: z.array(z.string())
});

// Success metric schema
export const SuccessMetricSchema = z.object({
  id: z.string(),
  type: z.enum(['testimonial', 'statistic', 'caseStudy', 'benchmark']),
  content: z.string(),
  industry: z.string(),
  audienceType: z.string(),
  assetTypes: z.array(z.enum(['deck', 'onepager', 'email', 'report', 'proposal'])),
  relevanceScore: z.number().min(0).max(100),
  performanceData: z.object({
    clickThroughRate: z.number().optional(),
    conversionRate: z.number().optional(),
    engagementScore: z.number().optional(),
    lastUsed: z.string().optional(),
    usageCount: z.number().default(0)
  }),
  validation: z.object({
    source: z.string(),
    verificationDate: z.string(),
    dataQuality: z.enum(['high', 'medium', 'low'])
  })
});

// Asset formatting schema
export const AssetFormatSchema = z.object({
  assetType: z.enum(['deck', 'onepager', 'email', 'report', 'proposal']),
  maxLength: z.number(),
  format: z.enum(['text', 'bullet', 'quote', 'statistic', 'story']),
  style: z.object({
    tone: z.enum(['professional', 'casual', 'inspirational', 'data-driven']),
    emphasis: z.enum(['bold', 'italic', 'highlight', 'normal']),
    placement: z.enum(['header', 'body', 'footer', 'sidebar'])
  })
});

// Performance tracking schema
export const MetricPerformanceSchema = z.object({
  metricId: z.string(),
  assetId: z.string(),
  audienceType: z.string(),
  industry: z.string(),
  performance: z.object({
    views: z.number(),
    clicks: z.number(),
    conversions: z.number(),
    engagement: z.number(),
    feedback: z.string().optional()
  }),
  timestamp: z.string(),
  context: z.record(z.string(), z.any())
});

// Type exports
export type SuccessStory = z.infer<typeof SuccessStorySchema>;
export type IndustryMetrics = z.infer<typeof IndustryMetricsSchema>;
export type SuccessMetric = z.infer<typeof SuccessMetricSchema>;
export type AssetFormat = z.infer<typeof AssetFormatSchema>;
export type MetricPerformance = z.infer<typeof MetricPerformanceSchema>;

// Industry categories
export const INDUSTRIES = [
  'technology',
  'healthcare',
  'finance',
  'education',
  'retail',
  'manufacturing',
  'consulting',
  'real-estate',
  'marketing',
  'legal',
  'non-profit',
  'government'
] as const;

// Audience types
export const AUDIENCE_TYPES = [
  'entrepreneurs',
  'executives',
  'managers',
  'professionals',
  'students',
  'investors',
  'consultants',
  'freelancers'
] as const;

// Asset types
export const ASSET_TYPES = [
  'deck',
  'onepager',
  'email',
  'report',
  'proposal',
  'whitepaper',
  'case-study',
  'brochure'
] as const;

// Default success stories
export const DEFAULT_SUCCESS_STORIES: SuccessStory[] = [
  {
    id: 'chaz-success',
    title: 'From Idea to $180K in Year One',
    description: 'Chaz transformed his consulting idea into a thriving business, generating $180K in revenue within the first year.',
    industry: 'consulting',
    businessSize: 'startup',
    audienceType: 'entrepreneurs',
    metrics: {
      revenueGrowth: 180000,
      timeToMarket: '12 months',
      customerSatisfaction: 98,
      implementationSuccess: 95
    },
    testimonial: 'This system helped me go from idea to $180K in revenue in just one year. The structured approach was game-changing.',
    author: 'Chaz',
    company: 'Chaz Consulting',
    position: 'Founder & CEO',
    verified: true,
    tags: ['consulting', 'startup', 'revenue-growth', 'quick-success'],
    performanceScore: 95
  },
  {
    id: 'entrepreneur-community',
    title: 'Join 1500+ Entrepreneurs Who\'ve Launched Digital Products',
    description: 'Over 1500 entrepreneurs have successfully launched digital products using our proven methodology.',
    industry: 'technology',
    businessSize: 'startup',
    audienceType: 'entrepreneurs',
    metrics: {
      implementationSuccess: 87,
      customerSatisfaction: 92,
      marketShare: 15
    },
    testimonial: 'Being part of this community of 1500+ entrepreneurs gave me the confidence and tools to launch successfully.',
    author: 'Sarah Chen',
    company: 'Digital Ventures',
    position: 'Founder',
    verified: true,
    tags: ['community', 'digital-products', 'entrepreneurs', 'launch'],
    performanceScore: 88
  }
];

// Industry benchmarks
export const INDUSTRY_BENCHMARKS: Record<string, IndustryMetrics> = {
  technology: {
    industry: 'technology',
    averageRevenueGrowth: 45,
    medianTimeToMarket: '18 months',
    customerSatisfactionBenchmark: 85,
    implementationSuccessRate: 78,
    marketSize: '$2.5T',
    growthRate: 12.5,
    topPerformers: ['SaaS', 'AI/ML', 'Cybersecurity', 'Cloud Services'],
    commonChallenges: ['Technical complexity', 'Market competition', 'Talent acquisition'],
    successFactors: ['Innovation', 'Scalability', 'User experience', 'Market timing']
  },
  healthcare: {
    industry: 'healthcare',
    averageRevenueGrowth: 28,
    medianTimeToMarket: '24 months',
    customerSatisfactionBenchmark: 88,
    implementationSuccessRate: 82,
    marketSize: '$4.2T',
    growthRate: 8.7,
    topPerformers: ['Digital Health', 'Telemedicine', 'Health Tech', 'Medical Devices'],
    commonChallenges: ['Regulatory compliance', 'Long sales cycles', 'Clinical validation'],
    successFactors: ['Compliance', 'Clinical efficacy', 'Patient safety', 'Integration']
  },
  finance: {
    industry: 'finance',
    averageRevenueGrowth: 32,
    medianTimeToMarket: '20 months',
    customerSatisfactionBenchmark: 83,
    implementationSuccessRate: 79,
    marketSize: '$3.8T',
    growthRate: 9.2,
    topPerformers: ['FinTech', 'Digital Banking', 'Investment Tech', 'InsurTech'],
    commonChallenges: ['Regulatory hurdles', 'Security requirements', 'Trust building'],
    successFactors: ['Security', 'Compliance', 'User trust', 'Innovation']
  },
  consulting: {
    industry: 'consulting',
    averageRevenueGrowth: 38,
    medianTimeToMarket: '6 months',
    customerSatisfactionBenchmark: 90,
    implementationSuccessRate: 85,
    marketSize: '$250B',
    growthRate: 11.5,
    topPerformers: ['Strategy', 'Digital Transformation', 'Operations', 'Technology'],
    commonChallenges: ['Client acquisition', 'Service delivery', 'Talent retention'],
    successFactors: ['Expertise', 'Client relationships', 'Value delivery', 'Innovation']
  }
};

// Asset formatting rules
export const ASSET_FORMATTING_RULES: Record<string, AssetFormat> = {
  deck: {
    assetType: 'deck',
    maxLength: 200,
    format: 'bullet',
    style: {
      tone: 'professional',
      emphasis: 'bold',
      placement: 'body'
    }
  },
  onepager: {
    assetType: 'onepager',
    maxLength: 150,
    format: 'statistic',
    style: {
      tone: 'data-driven',
      emphasis: 'highlight',
      placement: 'body'
    }
  },
  email: {
    assetType: 'email',
    maxLength: 100,
    format: 'quote',
    style: {
      tone: 'casual',
      emphasis: 'normal',
      placement: 'body'
    }
  },
  report: {
    assetType: 'report',
    maxLength: 300,
    format: 'story',
    style: {
      tone: 'professional',
      emphasis: 'normal',
      placement: 'body'
    }
  },
  proposal: {
    assetType: 'proposal',
    maxLength: 250,
    format: 'caseStudy',
    style: {
      tone: 'professional',
      emphasis: 'highlight',
      placement: 'body'
    }
  }
};
