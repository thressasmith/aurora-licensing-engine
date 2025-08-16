import { z } from 'zod';

// Analytics fact table schemas
export const OpportunityFactSchema = z.object({
  id: z.string().uuid(),
  opportunityId: z.string().uuid(),
  tenantId: z.string().uuid(),
  dateCreated: z.string(), // ISO date string
  stage: z.enum(['exploring', 'preparing', 'ready', 'negotiating', 'closed_won', 'closed_lost']),
  dealValue: z.number().positive(),
  probabilityScore: z.number().min(0).max(100),
  daysInCurrentStage: z.number().nonnegative(),
  leadSource: z.string(),
  industry: z.string(),
  createdAt: z.string()
});

export const RevenueFactSchema = z.object({
  id: z.string().uuid(),
  opportunityId: z.string().uuid(),
  tenantId: z.string().uuid(),
  revenueDate: z.string(), // ISO date string
  actualRevenue: z.number().nonnegative(),
  projectedRevenue: z.number().nonnegative(),
  revenueType: z.enum(['monthly_recurring', 'one_time', 'professional_services']),
  createdAt: z.string()
});

export const EngagementFactSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  tenantId: z.string().uuid(),
  eventDate: z.string(), // ISO date string
  eventType: z.enum(['login', 'draft_created', 'proposal_sent', 'comment_added', 'approval_requested', 'export_generated']),
  eventValue: z.number().optional(),
  sessionDuration: z.number().nonnegative(),
  createdAt: z.string()
});

export const DashboardUsageSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  dashboardSection: z.string(),
  timeSpent: z.number().nonnegative(), // seconds
  filtersApplied: z.record(z.string(), z.any()),
  exportActions: z.number().nonnegative().default(0),
  createdAt: z.string()
});

// KPI and metric schemas
export const KPISchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  value: z.number(),
  target: z.number().optional(),
  unit: z.string().optional(),
  trend: z.enum(['up', 'down', 'stable']).optional(),
  trendValue: z.number().optional(),
  color: z.string().optional(),
  lastUpdated: z.string()
});

export const ReadinessScoreSchema = z.object({
  averageScore: z.number().min(0).max(100),
  targetScore: z.number().min(0).max(100),
  scoreDistribution: z.array(z.object({
    range: z.string(),
    count: z.number(),
    percentage: z.number()
  })),
  trend: z.array(z.object({
    date: z.string(),
    score: z.number()
  }))
});

export const ConversionFunnelSchema = z.object({
  stages: z.array(z.object({
    stage: z.string(),
    count: z.number(),
    conversionRate: z.number(),
    targetRate: z.number(),
    color: z.string()
  })),
  totalOpportunities: z.number(),
  overallConversionRate: z.number()
});

export const DealSizeByTierSchema = z.object({
  starter: z.object({
    average: z.number(),
    count: z.number(),
    total: z.number()
  }),
  professional: z.object({
    average: z.number(),
    count: z.number(),
    total: z.number()
  }),
  enterprise: z.object({
    average: z.number(),
    count: z.number(),
    total: z.number()
  })
});

export const EmailMetricsSchema = z.object({
  openRate: z.object({
    current: z.number(),
    target: z.number(),
    trend: z.array(z.object({
      date: z.string(),
      rate: z.number()
    }))
  }),
  clickThroughRate: z.object({
    current: z.number(),
    target: z.number(),
    trend: z.array(z.object({
      date: z.string(),
      rate: z.number()
    }))
  }),
  totalEmails: z.number(),
  totalOpens: z.number(),
  totalClicks: z.number()
});

export const RevenueVelocitySchema = z.object({
  currentMonth: z.number(),
  previousMonth: z.number(),
  growthRate: z.number(),
  trend: z.array(z.object({
    month: z.string(),
    revenue: z.number()
  })),
  forecast: z.array(z.object({
    month: z.string(),
    projected: z.number(),
    confidence: z.number()
  }))
});

// Pipeline and stage schemas
export const PipelineStageSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  opportunities: z.array(z.object({
    id: z.string().uuid(),
    title: z.string(),
    dealValue: z.number(),
    probabilityScore: z.number(),
    daysInStage: z.number(),
    leadSource: z.string(),
    industry: z.string(),
    tenantName: z.string(),
    lastActivity: z.string(),
    isStuck: z.boolean(),
    escalationLevel: z.enum(['none', 'warning', 'critical']).default('none')
  })),
  totalValue: z.number(),
  totalCount: z.number(),
  averageProbability: z.number(),
  conversionRate: z.number()
});

export const StageConversionSchema = z.object({
  fromStage: z.string(),
  toStage: z.string(),
  conversionRate: z.number(),
  averageDays: z.number(),
  totalConversions: z.number(),
  trend: z.array(z.object({
    period: z.string(),
    rate: z.number()
  }))
});

// Revenue and forecasting schemas
export const RevenueProjectionSchema = z.object({
  period: z.string(),
  projected: z.number(),
  actual: z.number(),
  variance: z.number(),
  variancePercentage: z.number(),
  confidence: z.number()
});

export const CalculatorSyncSchema = z.object({
  totalDrafts: z.number(),
  pricedWithin7Days: z.number(),
  pricedWithin30Days: z.number(),
  percentageFresh: z.number(),
  lastSync: z.string(),
  nextSyncDue: z.string()
});

export const RevenueAttributionSchema = z.object({
  leadSource: z.string(),
  totalRevenue: z.number(),
  opportunityCount: z.number(),
  averageDealSize: z.number(),
  conversionRate: z.number()
});

export const SeasonalTrendSchema = z.object({
  year: z.number(),
  quarters: z.array(z.object({
    quarter: z.number(),
    revenue: z.number(),
    growthRate: z.number()
  })),
  seasonalFactors: z.array(z.object({
    month: z.number(),
    factor: z.number()
  }))
});

// Tenant and partner analytics schemas
export const TenantActivitySchema = z.object({
  tenantId: z.string().uuid(),
  tenantName: z.string(),
  activeUsers: z.number(),
  totalOpportunities: z.number(),
  totalRevenue: z.number(),
  growthRate: z.number(),
  healthScore: z.number().min(0).max(100),
  lastActivity: z.string(),
  sparklineData: z.array(z.object({
    date: z.string(),
    value: z.number()
  }))
});

export const UserEngagementSchema = z.object({
  tenantId: z.string().uuid(),
  tenantName: z.string(),
  userDistribution: z.array(z.object({
    activityLevel: z.string(),
    userCount: z.number(),
    percentage: z.number()
  })),
  averageSessionDuration: z.number(),
  featureAdoption: z.record(z.string(), z.number()),
  supportTickets: z.number(),
  satisfactionScore: z.number().min(1).max(5)
});

export const ChurnAnalysisSchema = z.object({
  currentQuarter: z.object({
    churnRate: z.number(),
    churnedTenants: z.number(),
    totalTenants: z.number()
  }),
  previousQuarter: z.object({
    churnRate: z.number(),
    churnedTenants: z.number(),
    totalTenants: z.number()
  }),
  trend: z.array(z.object({
    quarter: z.string(),
    churnRate: z.number()
  })),
  earlyWarningIndicators: z.array(z.object({
    tenantId: z.string().uuid(),
    tenantName: z.string(),
    riskScore: z.number(),
    indicators: z.array(z.string())
  }))
});

// Filter and segmentation schemas
export const FilterConfigSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  filters: z.record(z.string(), z.any()),
  isDefault: z.boolean().default(false),
  createdBy: z.string().uuid(),
  createdAt: z.string(),
  lastUsed: z.string().optional()
});

export const DateRangeSchema = z.object({
  type: z.enum(['last_7_days', 'last_30_days', 'last_90_days', 'this_quarter', 'last_quarter', 'this_year', 'last_year', 'custom']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  comparisonStartDate: z.string().optional(),
  comparisonEndDate: z.string().optional()
});

export const CohortAnalysisSchema = z.object({
  cohortDate: z.string(),
  cohortSize: z.number(),
  retention: z.array(z.object({
    period: z.number(),
    retainedUsers: z.number(),
    retentionRate: z.number()
  })),
  behavior: z.array(z.object({
    period: z.number(),
    averageRevenue: z.number(),
    averageEngagement: z.number()
  }))
});

// Predictive analytics schemas
export const DealClosurePredictionSchema = z.object({
  opportunityId: z.string().uuid(),
  probability30Days: z.number(),
  probability60Days: z.number(),
  probability90Days: z.number(),
  confidence: z.number(),
  factors: z.array(z.object({
    factor: z.string(),
    impact: z.number(),
    description: z.string()
  })),
  recommendations: z.array(z.string())
});

export const ChurnRiskScoringSchema = z.object({
  tenantId: z.string().uuid(),
  riskScore: z.number().min(0).max(100),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']),
  factors: z.array(z.object({
    factor: z.string(),
    weight: z.number(),
    value: z.any()
  })),
  predictedChurnDate: z.string().optional(),
  retentionProbability: z.number()
});

export const RevenueForecastSchema = z.object({
  period: z.string(),
  projectedRevenue: z.number(),
  confidenceInterval: z.object({
    lower: z.number(),
    upper: z.number()
  }),
  factors: z.array(z.object({
    factor: z.string(),
    impact: z.number()
  })),
  accuracy: z.number()
});

// Export and reporting schemas
export const ExportConfigSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: z.enum(['pdf', 'csv', 'excel', 'powerpoint']),
  filters: z.record(z.string(), z.any()),
  schedule: z.object({
    frequency: z.enum(['daily', 'weekly', 'monthly', 'quarterly']),
    dayOfWeek: z.number().optional(),
    dayOfMonth: z.number().optional(),
    time: z.string().optional(),
    recipients: z.array(z.string())
  }).optional(),
  createdAt: z.string(),
  lastRun: z.string().optional()
});

export const ReportSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  sections: z.array(z.object({
    title: z.string(),
    type: z.string(),
    config: z.record(z.string(), z.any())
  })),
  filters: z.record(z.string(), z.any()),
  createdBy: z.string().uuid(),
  createdAt: z.string(),
  lastModified: z.string()
});

// Type exports
export type OpportunityFact = z.infer<typeof OpportunityFactSchema>;
export type RevenueFact = z.infer<typeof RevenueFactSchema>;
export type EngagementFact = z.infer<typeof EngagementFactSchema>;
export type DashboardUsage = z.infer<typeof DashboardUsageSchema>;
export type KPI = z.infer<typeof KPISchema>;
export type ReadinessScore = z.infer<typeof ReadinessScoreSchema>;
export type ConversionFunnel = z.infer<typeof ConversionFunnelSchema>;
export type DealSizeByTier = z.infer<typeof DealSizeByTierSchema>;
export type EmailMetrics = z.infer<typeof EmailMetricsSchema>;
export type RevenueVelocity = z.infer<typeof RevenueVelocitySchema>;
export type PipelineStage = z.infer<typeof PipelineStageSchema>;
export type StageConversion = z.infer<typeof StageConversionSchema>;
export type RevenueProjection = z.infer<typeof RevenueProjectionSchema>;
export type CalculatorSync = z.infer<typeof CalculatorSyncSchema>;
export type RevenueAttribution = z.infer<typeof RevenueAttributionSchema>;
export type SeasonalTrend = z.infer<typeof SeasonalTrendSchema>;
export type TenantActivity = z.infer<typeof TenantActivitySchema>;
export type UserEngagement = z.infer<typeof UserEngagementSchema>;
export type ChurnAnalysis = z.infer<typeof ChurnAnalysisSchema>;
export type FilterConfig = z.infer<typeof FilterConfigSchema>;
export type DateRange = z.infer<typeof DateRangeSchema>;
export type CohortAnalysis = z.infer<typeof CohortAnalysisSchema>;
export type DealClosurePrediction = z.infer<typeof DealClosurePredictionSchema>;
export type ChurnRiskScoring = z.infer<typeof ChurnRiskScoringSchema>;
export type RevenueForecast = z.infer<typeof RevenueForecastSchema>;
export type ExportConfig = z.infer<typeof ExportConfigSchema>;
export type Report = z.infer<typeof ReportSchema>;

// Dashboard configuration constants
export const DASHBOARD_CONFIG = {
  // Performance targets
  performance: {
    loadTime: 2000, // 2 seconds
    chartRendering: 1000, // 1 second
    exportTime: 5000, // 5 seconds for 10K rows
    realTimeUpdate: 900000 // 15 minutes
  },
  
  // Chart configurations
  charts: {
    maxDataPoints: 10000,
    animationDuration: 300,
    responsiveBreakpoints: {
      mobile: 768,
      tablet: 1024,
      desktop: 1200
    }
  },
  
  // Real-time update intervals
  updateIntervals: {
    critical: 60000, // 1 minute
    standard: 300000, // 5 minutes
    background: 900000 // 15 minutes
  },
  
  // Export limits
  export: {
    maxRows: 100000,
    maxFileSize: 50 * 1024 * 1024, // 50MB
    supportedFormats: ['csv', 'excel', 'pdf', 'powerpoint']
  },
  
  // Access control
  access: {
    maxConcurrentUsers: 100,
    rateLimit: {
      exports: 10, // per hour
      apiCalls: 1000 // per minute
    }
  }
} as const;

// KPI targets and thresholds
export const KPI_TARGETS = {
  readinessScore: {
    target: 75,
    warning: 60,
    critical: 50
  },
  conversionRate: {
    target: 30,
    warning: 20,
    critical: 15
  },
  emailMetrics: {
    openRate: { target: 40, warning: 30 },
    clickThroughRate: { target: 10, warning: 7 }
  },
  churnRate: {
    target: 5,
    warning: 8,
    critical: 12
  },
  dealSize: {
    starter: 35000,
    professional: 55000,
    enterprise: 75000
  }
} as const;

// Chart color schemes
export const CHART_COLORS = {
  primary: ['#3B82F6', '#1D4ED8', '#1E40AF'],
  success: ['#10B981', '#059669', '#047857'],
  warning: ['#F59E0B', '#D97706', '#B45309'],
  danger: ['#EF4444', '#DC2626', '#B91C1C'],
  neutral: ['#6B7280', '#4B5563', '#374151'],
  // Stage-specific colors
  stages: {
    exploring: '#6B7280',
    preparing: '#F59E0B',
    ready: '#10B981',
    negotiating: '#3B82F6',
    closed_won: '#059669',
    closed_lost: '#DC2626'
  }
} as const;

// Default filter presets
export const DEFAULT_FILTERS: FilterConfig[] = [
  {
    id: 'default-all',
    name: 'All Data',
    filters: {},
    isDefault: true,
    createdBy: 'system',
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-this-quarter',
    name: 'This Quarter',
    filters: {
      dateRange: {
        type: 'this_quarter'
      }
    },
    isDefault: false,
    createdBy: 'system',
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-high-value',
    name: 'High Value Deals',
    filters: {
      dealValue: { min: 50000 }
    },
    isDefault: false,
    createdBy: 'system',
    createdAt: new Date().toISOString()
  }
];
