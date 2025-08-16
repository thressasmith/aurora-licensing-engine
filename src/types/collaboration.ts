import { z } from 'zod';

// User roles and permissions schemas
export const UserRoleSchema = z.enum(['admin', 'editor', 'commenter', 'auditor']);

export const PermissionSchema = z.object({
  canEdit: z.boolean(),
  canApprove: z.boolean(),
  canComment: z.boolean(),
  canLock: z.boolean(),
  canInvite: z.boolean(),
  canExport: z.boolean(),
  canViewAuditTrail: z.boolean(),
  canManageUsers: z.boolean(),
  canOverrideLocks: z.boolean(),
  canCreateVersions: z.boolean(),
  canDeleteVersions: z.boolean(),
  canManageWorkflows: z.boolean()
});

export const UserRoleConfigSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  tenantId: z.string().uuid(),
  roleType: UserRoleSchema,
  permissions: PermissionSchema,
  createdAt: z.string(),
  updatedAt: z.string()
});

// Real-time session schemas
export const CursorPositionSchema = z.object({
  x: z.number(),
  y: z.number(),
  slideIndex: z.number(),
  elementId: z.string().optional(),
  selectionStart: z.number().optional(),
  selectionEnd: z.number().optional()
});

export const ActiveSessionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  draftId: z.string().uuid(),
  cursorPosition: CursorPositionSchema.optional(),
  lastActivity: z.string(),
  sessionData: z.record(z.string(), z.any()),
  userInfo: z.object({
    name: z.string(),
    avatar: z.string().optional(),
    color: z.string(),
    isTyping: z.boolean().default(false),
    currentSection: z.string().optional()
  })
});

// Comment system schemas
export const CommentSchema = z.object({
  id: z.string().uuid(),
  draftVersionId: z.string().uuid(),
  userId: z.string().uuid(),
  parentCommentId: z.string().uuid().optional(),
  content: z.string(),
  positionData: z.object({
    slideIndex: z.number(),
    elementId: z.string().optional(),
    startOffset: z.number().optional(),
    endOffset: z.number().optional(),
    coordinates: z.object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number()
    }).optional()
  }),
  isResolved: z.boolean().default(false),
  mentionedUsers: z.array(z.string().uuid()),
  createdAt: z.string(),
  updatedAt: z.string(),
  userInfo: z.object({
    name: z.string(),
    avatar: z.string().optional(),
    role: UserRoleSchema
  }),
  replies: z.array(z.any()).optional(),
  status: z.enum(['active', 'resolved', 'archived']).default('active')
});

// Approval workflow schemas
export const WorkflowGateSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['brand_compliance', 'calculator_sync', 'watermark_enforcement', 'content_quality']),
  status: z.enum(['pending', 'passed', 'failed', 'warning']),
  required: z.boolean(),
  description: z.string(),
  details: z.record(z.string(), z.any()),
  checkedAt: z.string().optional(),
  checkedBy: z.string().uuid().optional()
});

export const ApprovalWorkflowSchema = z.object({
  id: z.string().uuid(),
  draftVersionId: z.string().uuid(),
  requestedBy: z.string().uuid(),
  approvedBy: z.string().uuid().optional(),
  workflowGates: z.array(WorkflowGateSchema),
  approvalStatus: z.enum(['pending', 'approved', 'rejected', 'needs_changes']),
  approvalNotes: z.string().optional(),
  digitalSignature: z.object({
    userId: z.string().uuid(),
    timestamp: z.string(),
    signature: z.string(),
    ipAddress: z.string().optional()
  }).optional(),
  createdAt: z.string(),
  approvedAt: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium')
});

// Section locking schemas
export const SectionLockSchema = z.object({
  id: z.string().uuid(),
  draftVersionId: z.string().uuid(),
  sectionIdentifier: z.string(),
  lockedBy: z.string().uuid(),
  lockReason: z.string(),
  lockedAt: z.string(),
  expiresAt: z.string().optional(),
  lockType: z.enum(['permanent', 'temporary', 'inherited']),
  canRequestOverride: z.boolean().default(true),
  overrideRequests: z.array(z.object({
    userId: z.string().uuid(),
    reason: z.string(),
    requestedAt: z.string(),
    status: z.enum(['pending', 'approved', 'rejected'])
  })).default([])
});

// Notification schemas
export const NotificationTypeSchema = z.enum([
  'mention', 
  'approval_request', 
  'approval_granted', 
  'lock_applied', 
  'due_date',
  'comment_reply',
  'version_created',
  'lock_override_request'
]);

export const NotificationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  notificationType: NotificationTypeSchema,
  title: z.string(),
  content: z.string(),
  relatedEntityId: z.string().uuid().optional(),
  isRead: z.boolean().default(false),
  sentVia: z.array(z.enum(['in_app', 'email', 'push', 'sms'])).default(['in_app']),
  createdAt: z.string(),
  readAt: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional()
});

// Real-time collaboration schemas
export const CollaborationEventSchema = z.object({
  id: z.string().uuid(),
  type: z.enum([
    'cursor_move',
    'text_change',
    'comment_added',
    'comment_resolved',
    'lock_applied',
    'lock_removed',
    'approval_requested',
    'approval_granted',
    'user_joined',
    'user_left',
    'typing_started',
    'typing_stopped'
  ]),
  userId: z.string().uuid(),
  draftId: z.string().uuid(),
  timestamp: z.string(),
  data: z.record(z.string(), z.any()),
  sessionId: z.string().uuid()
});

export const PresenceUpdateSchema = z.object({
  userId: z.string().uuid(),
  draftId: z.string().uuid(),
  status: z.enum(['online', 'away', 'offline', 'editing', 'viewing']),
  cursorPosition: CursorPositionSchema.optional(),
  currentSection: z.string().optional(),
  isTyping: z.boolean().default(false),
  lastSeen: z.string()
});

// Conflict resolution schemas
export const ConflictSchema = z.object({
  id: z.string().uuid(),
  draftId: z.string().uuid(),
  conflictingChanges: z.array(z.object({
    userId: z.string().uuid(),
    timestamp: z.string(),
    change: z.record(z.string(), z.any()),
    sessionId: z.string().uuid()
  })),
  resolution: z.enum(['automatic', 'manual', 'user_choice']),
  resolvedBy: z.string().uuid().optional(),
  resolvedAt: z.string().optional(),
  status: z.enum(['pending', 'resolved', 'ignored'])
});

// Type exports
export type UserRole = z.infer<typeof UserRoleSchema>;
export type Permission = z.infer<typeof PermissionSchema>;
export type UserRoleConfig = z.infer<typeof UserRoleConfigSchema>;
export type CursorPosition = z.infer<typeof CursorPositionSchema>;
export type ActiveSession = z.infer<typeof ActiveSessionSchema>;
export type Comment = z.infer<typeof CommentSchema>;
export type WorkflowGate = z.infer<typeof WorkflowGateSchema>;
export type ApprovalWorkflow = z.infer<typeof ApprovalWorkflowSchema>;
export type SectionLock = z.infer<typeof SectionLockSchema>;
export type NotificationType = z.infer<typeof NotificationTypeSchema>;
export type Notification = z.infer<typeof NotificationSchema>;
export type CollaborationEvent = z.infer<typeof CollaborationEventSchema>;
export type PresenceUpdate = z.infer<typeof PresenceUpdateSchema>;
export type Conflict = z.infer<typeof ConflictSchema>;

// Default permissions for each role
export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Permission> = {
  admin: {
    canEdit: true,
    canApprove: true,
    canComment: true,
    canLock: true,
    canInvite: true,
    canExport: true,
    canViewAuditTrail: true,
    canManageUsers: true,
    canOverrideLocks: true,
    canCreateVersions: true,
    canDeleteVersions: true,
    canManageWorkflows: true
  },
  editor: {
    canEdit: true,
    canApprove: false,
    canComment: true,
    canLock: false,
    canInvite: false,
    canExport: true,
    canViewAuditTrail: false,
    canManageUsers: false,
    canOverrideLocks: false,
    canCreateVersions: true,
    canDeleteVersions: false,
    canManageWorkflows: false
  },
  commenter: {
    canEdit: false,
    canApprove: false,
    canComment: true,
    canLock: false,
    canInvite: false,
    canExport: false,
    canViewAuditTrail: false,
    canManageUsers: false,
    canOverrideLocks: false,
    canCreateVersions: false,
    canDeleteVersions: false,
    canManageWorkflows: false
  },
  auditor: {
    canEdit: false,
    canApprove: false,
    canComment: false,
    canLock: false,
    canInvite: false,
    canExport: true,
    canViewAuditTrail: true,
    canManageUsers: false,
    canOverrideLocks: false,
    canCreateVersions: false,
    canDeleteVersions: false,
    canManageWorkflows: false
  }
};

// Workflow gate configurations
export const WORKFLOW_GATES: Record<string, Omit<WorkflowGate, 'id' | 'status' | 'checkedAt' | 'checkedBy'>> = {
  brand_compliance: {
    name: 'Brand Compliance Check',
    type: 'brand_compliance',
    required: true,
    description: 'Verify colors, logos, and style guide adherence',
    details: {
      checkColors: true,
      checkLogos: true,
      checkTypography: true,
      checkSpacing: true
    }
  },
  calculator_sync: {
    name: 'Calculator Sync Verification',
    type: 'calculator_sync',
    required: true,
    description: 'Ensure pricing data is ≤ 24 hours fresh',
    details: {
      maxAgeHours: 24,
      checkPricingTables: true,
      checkCurrencyRates: true
    }
  },
  watermark_enforcement: {
    name: 'Watermark Enforcement',
    type: 'watermark_enforcement',
    required: true,
    description: 'Apply watermarks based on license tier rules',
    details: {
      checkLicenseTier: true,
      applyWatermarks: true,
      watermarkOpacity: 0.3
    }
  },
  content_quality: {
    name: 'Content Quality Gate',
    type: 'content_quality',
    required: false,
    description: 'AI-powered content quality scoring',
    details: {
      minQualityScore: 80,
      checkGrammar: true,
      checkReadability: true,
      checkConsistency: true
    }
  }
};

// Real-time collaboration constants
export const COLLABORATION_CONFIG = {
  // Performance targets
  performance: {
    commentLoadingMs: 500,
    cursorUpdateLatencyMs: 100,
    approvalWorkflowMs: 2000,
    notificationDeliveryMs: 60000
  },
  
  // WebSocket configuration
  websocket: {
    reconnectAttempts: 5,
    reconnectDelayMs: 1000,
    heartbeatIntervalMs: 30000,
    connectionTimeoutMs: 10000
  },
  
  // Rate limiting
  rateLimiting: {
    cursorUpdatesPerSecond: 10,
    commentsPerMinute: 5,
    approvalRequestsPerHour: 10,
    lockRequestsPerHour: 5
  },
  
  // Session management
  session: {
    cleanupIntervalMs: 60000,
    maxInactiveTimeMs: 300000, // 5 minutes
    maxSessionsPerUser: 3
  },
  
  // Conflict resolution
  conflict: {
    autoResolveThresholdMs: 5000,
    maxConflictsPerSession: 10,
    conflictResolutionTimeoutMs: 30000
  }
} as const;

// User color palette for cursor tracking
export const USER_COLORS = [
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#8B5CF6', // Purple
  '#F97316', // Orange
  '#06B6D4', // Cyan
  '#EC4899', // Pink
  '#84CC16', // Lime
  '#6366F1'  // Indigo
];

// Notification templates
export const NOTIFICATION_TEMPLATES: Record<NotificationType, { title: string; content: string }> = {
  mention: {
    title: 'You were mentioned',
    content: '{userName} mentioned you in a comment on {draftName}'
  },
  approval_request: {
    title: 'Approval requested',
    content: '{userName} requested your approval for {draftName}'
  },
  approval_granted: {
    title: 'Approval granted',
    content: 'Your request for {draftName} has been approved by {userName}'
  },
  lock_applied: {
    title: 'Section locked',
    content: '{userName} locked a section in {draftName}'
  },
  due_date: {
    title: 'Due date approaching',
    content: 'The approval for {draftName} is due in {timeRemaining}'
  },
  comment_reply: {
    title: 'Comment reply',
    content: '{userName} replied to your comment on {draftName}'
  },
  version_created: {
    title: 'New version created',
    content: '{userName} created version {versionTag} of {draftName}'
  },
  lock_override_request: {
    title: 'Lock override requested',
    content: '{userName} requested to override a lock in {draftName}'
  }
};
