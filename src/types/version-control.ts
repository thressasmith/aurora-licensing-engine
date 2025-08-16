import { z } from 'zod';

// Version control schemas
export const DraftVersionSchema = z.object({
  id: z.string().uuid(),
  requestId: z.string().uuid(),
  versionNumber: z.number(),
  versionTag: z.string(), // v1, v2, v3, Final
  changesJson: z.string(), // JSON stringified changes
  createdAt: z.string(), // ISO timestamp
  createdBy: z.string().uuid(),
  isFinal: z.boolean().default(false),
  changeSummary: z.string(),
  changeSource: z.enum(['copy', 'design', 'pricing', 'branding', 'manual', 'auto']),
  author: z.string(),
  metadata: z.object({
    slideCount: z.number(),
    wordCount: z.number(),
    assetCount: z.number(),
    processingTime: z.number().optional(),
    modelUsed: z.string().optional()
  }),
  performance: z.object({
    loadTime: z.number().optional(),
    renderTime: z.number().optional(),
    exportTime: z.number().optional()
  })
});

// Refinement tracking schema
export const RefinementSchema = z.object({
  id: z.string().uuid(),
  draftVersionId: z.string().uuid(),
  suggestionType: z.enum(['copy', 'design', 'conversion', 'layout', 'content']),
  suggestionText: z.string(),
  accepted: z.boolean(),
  appliedAt: z.string().optional(), // ISO timestamp
  originalContent: z.string().optional(),
  newContent: z.string().optional(),
  confidence: z.number().min(0).max(100).optional(),
  aiModel: z.string().optional(),
  userFeedback: z.enum(['accepted', 'rejected', 'modified', 'pending']).optional()
});

// Change tracking schema
export const ChangeSchema = z.object({
  id: z.string().uuid(),
  versionId: z.string().uuid(),
  changeType: z.enum(['text', 'layout', 'styling', 'content', 'structure']),
  slideIndex: z.number().optional(),
  elementId: z.string().optional(),
  oldValue: z.string().optional(),
  newValue: z.string().optional(),
  changeDescription: z.string(),
  timestamp: z.string(),
  author: z.string().uuid()
});

// Version comparison schema
export const VersionComparisonSchema = z.object({
  baseVersionId: z.string().uuid(),
  compareVersionId: z.string().uuid(),
  differences: z.array(z.object({
    slideIndex: z.number(),
    elementId: z.string(),
    changeType: z.enum(['text', 'layout', 'styling', 'content', 'structure']),
    oldValue: z.string().optional(),
    newValue: z.string().optional(),
    changeDescription: z.string(),
    severity: z.enum(['low', 'medium', 'high', 'critical'])
  })),
  summary: z.object({
    totalChanges: z.number(),
    textChanges: z.number(),
    layoutChanges: z.number(),
    stylingChanges: z.number(),
    contentChanges: z.number()
  }),
  comparisonTimestamp: z.string()
});

// Version timeline schema
export const VersionTimelineSchema = z.object({
  requestId: z.string().uuid(),
  versions: z.array(DraftVersionSchema),
  currentVersion: z.string().uuid(),
  finalVersion: z.string().uuid().optional(),
  timeline: z.object({
    createdAt: z.string(),
    lastModified: z.string(),
    totalVersions: z.number(),
    archivedVersions: z.number(),
    retentionPeriod: z.number() // days
  }),
  performance: z.object({
    averageRestoreTime: z.number(),
    averageCompareTime: z.number(),
    finalVersionPercentage: z.number()
  })
});

// Export configuration schema
export const ExportConfigSchema = z.object({
  versionId: z.string().uuid(),
  format: z.enum(['pdf', 'pptx', 'docx', 'html', 'json']),
  includeMetadata: z.boolean().default(true),
  includeVersionHistory: z.boolean().default(false),
  watermark: z.boolean().default(false),
  compression: z.boolean().default(true),
  quality: z.enum(['draft', 'standard', 'high', 'print']).default('standard')
});

// Performance metrics schema
export const PerformanceMetricsSchema = z.object({
  versionId: z.string().uuid(),
  metrics: z.object({
    restoreActions: z.number(),
    compareLoads: z.number(),
    exportCount: z.number(),
    finalizationRate: z.number()
  }),
  timings: z.object({
    restoreTime: z.number(),
    compareTime: z.number(),
    exportTime: z.number(),
    loadTime: z.number()
  }),
  userExperience: z.object({
    satisfactionScore: z.number().min(1).max(5).optional(),
    feedback: z.string().optional(),
    reportedIssues: z.array(z.string>())
  })
});

// Type exports
export type DraftVersion = z.infer<typeof DraftVersionSchema>;
export type Refinement = z.infer<typeof RefinementSchema>;
export type Change = z.infer<typeof ChangeSchema>;
export type VersionComparison = z.infer<typeof VersionComparisonSchema>;
export type VersionTimeline = z.infer<typeof VersionTimelineSchema>;
export type ExportConfig = z.infer<typeof ExportConfigSchema>;
export type PerformanceMetrics = z.infer<typeof PerformanceMetricsSchema>;

// Version control constants
export const VERSION_CONTROL_CONFIG = {
  maxVisibleVersions: 10,
  retentionPeriod: 365, // days
  autosaveInterval: 30000, // 30 seconds
  maxVersionNumber: 999,
  performanceTargets: {
    restoreActions: 2, // clicks
    compareLoadTime: 2000, // milliseconds
    finalVersionPercentage: 80 // percent
  },
  changeSources: {
    copy: 'Copy',
    design: 'Design',
    pricing: 'Pricing',
    branding: 'Branding',
    manual: 'Manual Edit',
    auto: 'Auto-save'
  },
  versionTags: {
    draft: 'Draft',
    final: 'Final',
    archived: 'Archived'
  }
} as const;

// Change source icons and colors
export const CHANGE_SOURCE_STYLES = {
  copy: {
    icon: '📝',
    color: '#3B82F6',
    backgroundColor: '#DBEAFE'
  },
  design: {
    icon: '🎨',
    color: '#8B5CF6',
    backgroundColor: '#EDE9FE'
  },
  pricing: {
    icon: '💰',
    color: '#10B981',
    backgroundColor: '#D1FAE5'
  },
  branding: {
    icon: '🏷️',
    color: '#F59E0B',
    backgroundColor: '#FEF3C7'
  },
  manual: {
    icon: '✏️',
    color: '#EF4444',
    backgroundColor: '#FEE2E2'
  },
  auto: {
    icon: '🤖',
    color: '#6B7280',
    backgroundColor: '#F3F4F6'
  }
} as const;

// Version comparison highlighting
export const COMPARISON_HIGHLIGHTS = {
  text: {
    color: '#FCD34D',
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B'
  },
  layout: {
    color: '#A78BFA',
    backgroundColor: '#EDE9FE',
    borderColor: '#8B5CF6'
  },
  styling: {
    color: '#FCA5A5',
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444'
  },
  content: {
    color: '#86EFAC',
    backgroundColor: '#D1FAE5',
    borderColor: '#10B981'
  },
  structure: {
    color: '#93C5FD',
    backgroundColor: '#DBEAFE',
    borderColor: '#3B82F6'
  }
} as const;

// Database schema for version control
export const DATABASE_SCHEMA = {
  draftVersions: `
    CREATE TABLE draft_versions (
      id UUID PRIMARY KEY,
      request_id UUID NOT NULL,
      version_number INTEGER NOT NULL,
      version_tag VARCHAR(10) NOT NULL,
      changes_json TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      created_by UUID NOT NULL,
      is_final BOOLEAN DEFAULT FALSE,
      change_summary TEXT NOT NULL,
      change_source VARCHAR(20) NOT NULL,
      author VARCHAR(255) NOT NULL,
      metadata JSONB,
      performance JSONB,
      UNIQUE(request_id, version_number)
    );
    
    CREATE INDEX idx_draft_versions_request_id ON draft_versions(request_id);
    CREATE INDEX idx_draft_versions_created_at ON draft_versions(created_at);
    CREATE INDEX idx_draft_versions_is_final ON draft_versions(is_final);
  `,
  
  refinements: `
    CREATE TABLE refinements (
      id UUID PRIMARY KEY,
      draft_version_id UUID NOT NULL REFERENCES draft_versions(id),
      suggestion_type VARCHAR(20) NOT NULL,
      suggestion_text TEXT NOT NULL,
      accepted BOOLEAN DEFAULT FALSE,
      applied_at TIMESTAMP WITH TIME ZONE,
      original_content TEXT,
      new_content TEXT,
      confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
      ai_model VARCHAR(100),
      user_feedback VARCHAR(20),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    
    CREATE INDEX idx_refinements_version_id ON refinements(draft_version_id);
    CREATE INDEX idx_refinements_suggestion_type ON refinements(suggestion_type);
    CREATE INDEX idx_refinements_accepted ON refinements(accepted);
  `,
  
  changes: `
    CREATE TABLE changes (
      id UUID PRIMARY KEY,
      version_id UUID NOT NULL REFERENCES draft_versions(id),
      change_type VARCHAR(20) NOT NULL,
      slide_index INTEGER,
      element_id VARCHAR(100),
      old_value TEXT,
      new_value TEXT,
      change_description TEXT NOT NULL,
      timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      author UUID NOT NULL
    );
    
    CREATE INDEX idx_changes_version_id ON changes(version_id);
    CREATE INDEX idx_changes_change_type ON changes(change_type);
    CREATE INDEX idx_changes_slide_index ON changes(slide_index);
  `,
  
  versionComparisons: `
    CREATE TABLE version_comparisons (
      id UUID PRIMARY KEY,
      base_version_id UUID NOT NULL REFERENCES draft_versions(id),
      compare_version_id UUID NOT NULL REFERENCES draft_versions(id),
      differences JSONB NOT NULL,
      summary JSONB NOT NULL,
      comparison_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(base_version_id, compare_version_id)
    );
    
    CREATE INDEX idx_version_comparisons_base ON version_comparisons(base_version_id);
    CREATE INDEX idx_version_comparisons_compare ON version_comparisons(compare_version_id);
  `,
  
  performanceMetrics: `
    CREATE TABLE performance_metrics (
      id UUID PRIMARY KEY,
      version_id UUID NOT NULL REFERENCES draft_versions(id),
      metrics JSONB NOT NULL,
      timings JSONB NOT NULL,
      user_experience JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    
    CREATE INDEX idx_performance_metrics_version_id ON performance_metrics(version_id);
    CREATE INDEX idx_performance_metrics_created_at ON performance_metrics(created_at);
  `
} as const;
