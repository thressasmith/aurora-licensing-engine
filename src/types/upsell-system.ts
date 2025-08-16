import { z } from 'zod';

// Core upsell product schemas
export const UpsellProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  originalPrice: z.number().optional(),
  category: z.enum(['course', 'membership', 'tool', 'service', 'template']),
  type: z.enum(['core', 'need-based', 'seasonal', 'exclusive']),
  targetAudience: z.array(z.string()),
  industryFit: z.array(z.string()),
  complexity: z.enum(['beginner', 'intermediate', 'advanced']),
  deliveryFormat: z.enum(['digital', 'live', 'hybrid', 'self-paced']),
  duration: z.string(),
  valueProposition: z.string(),
  features: z.array(z.string()),
  successMetrics: z.object({
    conversionRate: z.number().optional(),
    averageRating: z.number().optional(),
    completionRate: z.number().optional(),
    customerSatisfaction: z.number().optional()
  }),
  tags: z.array(z.string()),
  isActive: z.boolean().default(true)
});

// Upsell recommendation schema
export const UpsellRecommendationSchema = z.object({
  id: z.string(),
  productId: z.string(),
  opportunityId: z.string(),
  customerProfile: z.string(),
  recommendationReason: z.string(),
  relevanceScore: z.number().min(0).max(100),
  urgencyLevel: z.enum(['low', 'medium', 'high', 'critical']),
  timing: z.enum(['immediate', 'short-term', 'long-term']),
  pricing: z.object({
    suggestedPrice: z.number(),
    discountPercentage: z.number().optional(),
    paymentTerms: z.string().optional(),
    bundleDiscount: z.number().optional()
  }),
  positioning: z.object({
    headline: z.string(),
    subheadline: z.string(),
    callToAction: z.string(),
    objectionHandling: z.array(z.string>())
  }),
  expectedOutcome: z.object({
    revenueImpact: z.number(),
    customerLifetimeValue: z.number(),
    implementationTime: z.string(),
    riskLevel: z.enum(['low', 'medium', 'high'])
  }),
  sequence: z.object({
    order: z.number(),
    trigger: z.string(),
    dependencies: z.array(z.string>())
  })
});

// Upsell sequence schema
export const UpsellSequenceSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  opportunityId: z.string(),
  recommendations: z.array(UpsellRecommendationSchema),
  sequenceType: z.enum(['linear', 'branching', 'adaptive']),
  timeline: z.object({
    startDate: z.string(),
    endDate: z.string(),
    milestones: z.array(z.object({
      day: z.number(),
      action: z.string(),
      expectedOutcome: z.string()
    }))
  }),
  optimization: z.object({
    conversionTarget: z.number(),
    revenueTarget: z.number(),
    customerSatisfactionTarget: z.number(),
    adjustmentTriggers: z.array(z.string>())
  }),
  performance: z.object({
    currentRevenue: z.number(),
    projectedRevenue: z.number(),
    conversionRate: z.number(),
    customerSatisfaction: z.number()
  })
});

// Customer profile schema for upsell targeting
export const CustomerProfileSchema = z.object({
  id: z.string(),
  customerType: z.enum(['startup', 'small-business', 'medium-business', 'enterprise', 'freelancer']),
  industry: z.string(),
  budgetRange: z.enum(['<$1K', '$1K-$5K', '$5K-$25K', '$25K-$100K', '>$100K']),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  painPoints: z.array(z.string()),
  goals: z.array(z.string()),
  previousPurchases: z.array(z.string()),
  engagementLevel: z.enum(['low', 'medium', 'high', 'vip']),
  decisionMakingStyle: z.enum(['analytical', 'intuitive', 'collaborative', 'decisive']),
  preferredCommunication: z.enum(['email', 'phone', 'video', 'in-person']),
  timeConstraints: z.enum(['immediate', '1-2-weeks', '1-month', 'flexible'])
});

// Opportunity analysis schema
export const OpportunityAnalysisSchema = z.object({
  id: z.string(),
  opportunityType: z.enum(['content-creation', 'marketing', 'licensing', 'consulting', 'training']),
  complexity: z.enum(['simple', 'moderate', 'complex', 'enterprise']),
  timeline: z.enum(['urgent', 'standard', 'flexible', 'long-term']),
  budget: z.number(),
  teamSize: z.number(),
  industry: z.string(),
  riskFactors: z.array(z.string()),
  successIndicators: z.array(z.string()),
  competitiveLandscape: z.enum(['low', 'medium', 'high']),
  marketTiming: z.enum(['early', 'growth', 'mature', 'declining'])
});

// Type exports
export type UpsellProduct = z.infer<typeof UpsellProductSchema>;
export type UpsellRecommendation = z.infer<typeof UpsellRecommendationSchema>;
export type UpsellSequence = z.infer<typeof UpsellSequenceSchema>;
export type CustomerProfile = z.infer<typeof CustomerProfileSchema>;
export type OpportunityAnalysis = z.infer<typeof OpportunityAnalysisSchema>;

// Core upsell products
export const CORE_UPSELL_PRODUCTS: UpsellProduct[] = [
  {
    id: 'one-day-ebook-course',
    name: 'One Day EBook Course',
    description: 'Create licensable content in 24 hours with our proven methodology',
    price: 990,
    originalPrice: 1497,
    category: 'course',
    type: 'core',
    targetAudience: ['entrepreneurs', 'content-creators', 'consultants', 'freelancers'],
    industryFit: ['all'],
    complexity: 'beginner',
    deliveryFormat: 'self-paced',
    duration: '24 hours',
    valueProposition: 'Transform your expertise into licensable content in just one day',
    features: [
      'Step-by-step content creation framework',
      'Licensing template library',
      'Pricing strategy guide',
      '24/7 community support',
      'Lifetime access to updates'
    ],
    successMetrics: {
      conversionRate: 12.5,
      averageRating: 4.8,
      completionRate: 94,
      customerSatisfaction: 96
    },
    tags: ['content-creation', 'licensing', 'quick-start', 'ebook'],
    isActive: true
  },
  {
    id: 'simple-marketing-course',
    name: 'Simple Marketing Course',
    description: 'Market your licensed products effectively with proven strategies',
    price: 49,
    originalPrice: 97,
    category: 'course',
    type: 'core',
    targetAudience: ['entrepreneurs', 'small-business-owners', 'marketers'],
    industryFit: ['all'],
    complexity: 'beginner',
    deliveryFormat: 'self-paced',
    duration: '2 weeks',
    valueProposition: 'Learn simple marketing strategies that actually work for licensed products',
    features: [
      'Marketing fundamentals for licensing',
      'Social media strategies',
      'Email marketing templates',
      'Conversion optimization tips',
      'Case studies and examples'
    ],
    successMetrics: {
      conversionRate: 18.3,
      averageRating: 4.6,
      completionRate: 87,
      customerSatisfaction: 89
    },
    tags: ['marketing', 'licensing', 'beginner-friendly', 'practical'],
    isActive: true
  },
  {
    id: 'monthly-membership',
    name: 'Monthly Membership',
    description: 'Continuous updates and community support for ongoing success',
    price: 99,
    originalPrice: 149,
    category: 'membership',
    type: 'core',
    targetAudience: ['entrepreneurs', 'consultants', 'business-owners'],
    industryFit: ['all'],
    complexity: 'intermediate',
    deliveryFormat: 'hybrid',
    duration: 'ongoing',
    valueProposition: 'Stay ahead with continuous updates, new templates, and community support',
    features: [
      'Monthly content updates',
      'Exclusive templates and tools',
      'Community forum access',
      'Expert Q&A sessions',
      'Priority customer support'
    ],
    successMetrics: {
      conversionRate: 8.7,
      averageRating: 4.9,
      completionRate: 92,
      customerSatisfaction: 94
    },
    tags: ['membership', 'community', 'ongoing-support', 'exclusive'],
    isActive: true
  }
];

// Need-based upsell products
export const NEED_BASED_UPSELLS: Record<string, UpsellProduct[]> = {
  'content-creation': [
    {
      id: 'content-creation-suite',
      name: 'Content Creation Suite',
      description: 'Professional tools and templates for creating high-quality licensable content',
      price: 297,
      category: 'tool',
      type: 'need-based',
      targetAudience: ['content-creators', 'consultants', 'professionals'],
      industryFit: ['all'],
      complexity: 'intermediate',
      deliveryFormat: 'digital',
      duration: 'lifetime',
      valueProposition: 'Everything you need to create professional, licensable content',
      features: [
        'Professional templates library',
        'Content planning tools',
        'Quality assurance checklists',
        'Branding guidelines',
        'Export formats (PDF, Word, HTML)'
      ],
      successMetrics: {
        conversionRate: 15.2,
        averageRating: 4.7,
        completionRate: 91,
        customerSatisfaction: 93
      },
      tags: ['content-creation', 'templates', 'tools', 'professional'],
      isActive: true
    }
  ],
  'marketing-automation': [
    {
      id: 'marketing-automation-system',
      name: 'Marketing Automation System',
      description: 'Automate your marketing processes and scale your licensing business',
      price: 497,
      category: 'tool',
      type: 'need-based',
      targetAudience: ['entrepreneurs', 'marketers', 'business-owners'],
      industryFit: ['all'],
      complexity: 'intermediate',
      deliveryFormat: 'digital',
      duration: 'lifetime',
      valueProposition: 'Scale your marketing efforts without increasing your workload',
      features: [
        'Email automation workflows',
        'Social media scheduling',
        'Lead scoring system',
        'Analytics dashboard',
        'Integration with popular platforms'
      ],
      successMetrics: {
        conversionRate: 11.8,
        averageRating: 4.5,
        completionRate: 88,
        customerSatisfaction: 90
      },
      tags: ['marketing', 'automation', 'scaling', 'tools'],
      isActive: true
    }
  ],
  'advanced-licensing': [
    {
      id: 'advanced-licensing-framework',
      name: 'Advanced Licensing Framework',
      description: 'Complex licensing structures for enterprise and high-value opportunities',
      price: 1497,
      category: 'service',
      type: 'need-based',
      targetAudience: ['enterprise', 'consultants', 'legal-professionals'],
      industryFit: ['all'],
      complexity: 'advanced',
      deliveryFormat: 'hybrid',
      duration: '3 months',
      valueProposition: 'Navigate complex licensing scenarios with confidence',
      features: [
        'Legal framework guidance',
        'Contract templates',
        'Negotiation strategies',
        'Risk assessment tools',
        'Expert consultation hours'
      ],
      successMetrics: {
        conversionRate: 6.3,
        averageRating: 4.9,
        completionRate: 95,
        customerSatisfaction: 97
      },
      tags: ['licensing', 'advanced', 'legal', 'enterprise'],
      isActive: true
    }
  ],
  'industry-templates': [
    {
      id: 'industry-specific-templates',
      name: 'Industry-Specific Templates',
      description: 'Specialized templates and frameworks for your specific industry',
      price: 197,
      category: 'template',
      type: 'need-based',
      targetAudience: ['professionals', 'consultants', 'industry-experts'],
      industryFit: ['healthcare', 'finance', 'technology', 'education'],
      complexity: 'intermediate',
      deliveryFormat: 'digital',
      duration: 'lifetime',
      valueProposition: 'Industry-proven templates that speak your audience\'s language',
      features: [
        'Industry-specific frameworks',
        'Regulatory compliance guides',
        'Best practice examples',
        'Customizable templates',
        'Industry terminology guides'
      ],
      successMetrics: {
        conversionRate: 13.7,
        averageRating: 4.6,
        completionRate: 89,
        customerSatisfaction: 91
      },
      tags: ['industry-specific', 'templates', 'frameworks', 'compliance'],
      isActive: true
    }
  ],
  'professional-services': [
    {
      id: 'professional-services-addon',
      name: 'Professional Services Add-On',
      description: 'Expert guidance and support for your licensing implementation',
      price: 997,
      category: 'service',
      type: 'need-based',
      targetAudience: ['entrepreneurs', 'business-owners', 'consultants'],
      industryFit: ['all'],
      complexity: 'intermediate',
      deliveryFormat: 'live',
      duration: '1 month',
      valueProposition: 'Get expert guidance to ensure your licensing success',
      features: [
        '1-on-1 strategy sessions',
        'Implementation support',
        'Performance optimization',
        'Troubleshooting assistance',
        'Ongoing consultation'
      ],
      successMetrics: {
        conversionRate: 9.2,
        averageRating: 4.8,
        completionRate: 93,
        customerSatisfaction: 95
      },
      tags: ['professional-services', 'consulting', 'support', 'guidance'],
      isActive: true
    }
  ]
};

// Pricing optimization factors
export const PRICING_OPTIMIZATION = {
  customerProfile: {
    'startup': { discount: 0.15, paymentTerms: 'net-30' },
    'small-business': { discount: 0.10, paymentTerms: 'net-15' },
    'medium-business': { discount: 0.05, paymentTerms: 'net-15' },
    'enterprise': { discount: 0.00, paymentTerms: 'net-30' },
    'freelancer': { discount: 0.20, paymentTerms: 'net-7' }
  },
  opportunityValue: {
    'low': { discount: 0.20, urgency: 'low' },
    'medium': { discount: 0.10, urgency: 'medium' },
    'high': { discount: 0.05, urgency: 'high' },
    'enterprise': { discount: 0.00, urgency: 'critical' }
  },
  timing: {
    'immediate': { discount: 0.00, urgency: 'critical' },
    'short-term': { discount: 0.05, urgency: 'high' },
    'long-term': { discount: 0.15, urgency: 'low' }
  }
} as const;
