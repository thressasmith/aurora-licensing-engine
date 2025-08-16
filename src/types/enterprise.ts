// Aurora Enterprise Data Architecture Types
// Comprehensive security, compliance, and audit capabilities

// Core entity types
export interface Tenant {
  id: string;
  name: string;
  domain: string;
  industry: string;
  region: string;
  complianceFrameworks: string[];
  dataProcessingPurposes: Record<string, string>;
  retentionPolicies: Record<string, any>;
  securitySettings: SecuritySettings;
  status: 'active' | 'suspended' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  emailVerified: boolean;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  status: UserStatus;
  lastLogin?: string;
  passwordChangedAt: string;
  failedLoginAttempts: number;
  lockedUntil?: string;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  backupCodes?: string[];
  gdprConsent: boolean;
  gdprConsentDate?: string;
  dataRetentionConsent: boolean;
  marketingConsent: boolean;
  timezone: string;
  locale: string;
  accessibilityPreferences?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface Opportunity {
  id: string;
  tenantId: string;
  title: string;
  description?: string;
  industry?: string;
  region?: string;
  readinessScore: number;
  readinessStage: ReadinessStage;
  revenuePotential?: number;
  probabilityPercentage: number;
  expectedCloseDate?: string;
  actualCloseDate?: string;
  leadSource?: string;
  assignedUserId?: string;
  complianceRequirements?: Record<string, any>;
  dataClassification: DataClassification;
  retentionPolicyId?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface DraftVersion {
  id: string;
  opportunityId: string;
  versionNumber: number;
  versionLabel?: string;
  contentHash: string;
  changesSummary?: string;
  changeType: ChangeType;
  filePaths: string[];
  watermarkApplied: boolean;
  encryptionKeyId?: string;
  complianceChecked: boolean;
  complianceIssues?: ComplianceIssue[];
  approvalRequired: boolean;
  isFinal: boolean;
  retentionDate?: string;
  createdAt: string;
  createdBy?: string;
  approvedAt?: string;
  approvedBy?: string;
}

// Security and compliance types
export interface SecuritySettings {
  mfaRequired: boolean;
  mfaMethods: MFAMethod[];
  ipRestrictions?: string[];
  sessionTimeoutMinutes: number;
  passwordPolicy: PasswordPolicy;
  encryptionLevel: EncryptionLevel;
  auditLogging: boolean;
  dataClassification: boolean;
}

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  maxAgeDays: number;
  preventReuse: number;
}

export interface EncryptionKey {
  id: string;
  keyIdentifier: string;
  algorithm: string;
  keyPurpose: KeyPurpose;
  status: KeyStatus;
  createdAt: string;
  rotatedAt?: string;
  expiresAt?: string;
}

export interface RetentionPolicy {
  id: string;
  name: string;
  description?: string;
  dataType: string;
  retentionPeriodDays?: number;
  autoDelete: boolean;
  complianceBasis?: string;
  geographicScope?: string[];
  createdAt: string;
  updatedAt: string;
}

// Audit and logging types
export interface AuditLog {
  id: string;
  tenantId: string;
  userId?: string;
  sessionId?: string;
  actionType: string;
  resourceType?: string;
  resourceId?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  complianceEvent: boolean;
  riskLevel: RiskLevel;
  geolocation?: Geolocation;
  additionalMetadata?: Record<string, any>;
  createdAt: string;
}

export interface SecurityEvent {
  id: string;
  tenantId: string;
  eventType: string;
  severity: RiskLevel;
  description: string;
  affectedUserId?: string;
  affectedResource?: string;
  affectedResourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  geolocation?: Geolocation;
  threatIndicators?: ThreatIndicator[];
  mitigationApplied?: MitigationAction[];
  status: SecurityEventStatus;
  assignedTo?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface BreachNotification {
  id: string;
  tenantId: string;
  breachType: string;
  description: string;
  affectedDataTypes: string[];
  affectedIndividualsCount?: number;
  riskLevel: RiskLevel;
  discoveredAt: string;
  reportedAt: string;
  regulatoryDeadline?: string;
  notificationSent: boolean;
  notificationRecipients: string[];
  mitigationActions: MitigationAction[];
  status: BreachStatus;
  createdAt: string;
  updatedAt: string;
}

// GDPR/CCPA compliance types
export interface DataSubjectRequest {
  id: string;
  requestType: DSRRequestType;
  subjectEmail: string;
  subjectUserId?: string;
  requestDetails: string;
  legalBasis?: string;
  status: DSRStatus;
  requestedBy: string;
  assignedTo?: string;
  deadlineDate?: string;
  completedAt?: string;
  completionNotes?: string;
  exportedDataPath?: string;
  verificationMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsentRecord {
  id: string;
  userId: string;
  tenantId: string;
  consentType: string;
  consentStatus: boolean;
  legalBasis?: string;
  consentText: string;
  consentVersion: string;
  ipAddress?: string;
  userAgent?: string;
  grantedAt: string;
  withdrawnAt?: string;
  expiresAt?: string;
}

export interface DataProcessingActivity {
  id: string;
  tenantId: string;
  activityName: string;
  description?: string;
  purpose: string;
  legalBasis: LegalBasis;
  dataCategories: string[];
  dataSubjects: string[];
  dataRecipients: string[];
  retentionPeriod?: string;
  securityMeasures: string[];
  riskAssessmentScore: number;
  dpiaRequired: boolean;
  dpiaStatus: DPIStatus;
  createdAt: string;
  updatedAt: string;
}

// Compliance framework types
export interface ComplianceFramework {
  id: string;
  name: string;
  version?: string;
  description?: string;
  applicableRegions: string[];
  requirements: ComplianceRequirement[];
  controls: SecurityControl[];
  assessmentFrequency: string;
  lastAssessmentDate?: string;
  nextAssessmentDate?: string;
  complianceStatus: ComplianceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceAssessment {
  id: string;
  frameworkId: string;
  tenantId: string;
  assessmentDate: string;
  assessorId?: string;
  scope: string;
  methodology: string;
  findings: ComplianceFinding[];
  riskRatings: RiskRating[];
  remediationPlan: RemediationAction[];
  overallScore: number;
  status: AssessmentStatus;
  createdAt: string;
  updatedAt: string;
}

// Backup and recovery types
export interface BackupRecord {
  id: string;
  tenantId: string;
  backupType: BackupType;
  backupLocation: string;
  backupSizeBytes?: number;
  encryptionKeyId?: string;
  backupHash: string;
  status: BackupStatus;
  startedAt: string;
  completedAt?: string;
  retentionUntil?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
}

// Enums and constants
export type UserRole = 'super_admin' | 'tenant_admin' | 'editor' | 'commenter' | 'auditor';
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'pending_verification';
export type ReadinessStage = 'exploring' | 'preparing' | 'ready' | 'negotiating' | 'closed_won' | 'closed_lost';
export type DataClassification = 'public' | 'internal' | 'confidential' | 'restricted';
export type ChangeType = 'content' | 'design' | 'pricing' | 'compliance';
export type KeyPurpose = 'data_encryption' | 'backup_encryption' | 'session_encryption';
export type KeyStatus = 'active' | 'inactive' | 'retired' | 'compromised';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type SecurityEventStatus = 'open' | 'investigating' | 'resolved' | 'false_positive';
export type BreachStatus = 'investigating' | 'contained' | 'resolved' | 'reported';
export type DSRRequestType = 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction';
export type DSRStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';
export type LegalBasis = 'consent' | 'contract' | 'legitimate_interest' | 'vital_interests' | 'public_task' | 'legal_obligation';
export type DPIStatus = 'not_started' | 'in_progress' | 'completed' | 'review_required';
export type ComplianceStatus = 'not_assessed' | 'compliant' | 'non_compliant' | 'partially_compliant';
export type AssessmentStatus = 'draft' | 'review' | 'final' | 'approved';
export type BackupType = 'full' | 'incremental' | 'differential';
export type BackupStatus = 'in_progress' | 'completed' | 'failed' | 'verified';
export type VerificationStatus = 'pending' | 'passed' | 'failed';
export type MFAMethod = 'totp' | 'sms' | 'email' | 'hardware_token';
export type EncryptionLevel = 'standard' | 'enhanced' | 'enterprise' | 'government';

// Complex type definitions
export interface ComplianceIssue {
  type: string;
  severity: RiskLevel;
  description: string;
  affectedFields: string[];
  remediationSteps: string[];
  deadline?: string;
}

export interface ThreatIndicator {
  type: string;
  value: string;
  confidence: number;
  source: string;
  firstSeen: string;
  lastSeen: string;
}

export interface MitigationAction {
  action: string;
  description: string;
  implementedAt: string;
  implementedBy: string;
  effectiveness: 'low' | 'medium' | 'high';
}

export interface Geolocation {
  country: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export interface ComplianceRequirement {
  id: string;
  name: string;
  description: string;
  category: string;
  mandatory: boolean;
  assessmentCriteria: string[];
  evidenceRequired: string[];
}

export interface SecurityControl {
  id: string;
  name: string;
  description: string;
  category: string;
  implementationStatus: 'not_implemented' | 'partially_implemented' | 'fully_implemented';
  effectiveness: 'low' | 'medium' | 'high';
  lastTested?: string;
  nextTestDate?: string;
}

export interface ComplianceFinding {
  id: string;
  requirementId: string;
  finding: string;
  severity: RiskLevel;
  impact: string;
  recommendation: string;
  deadline?: string;
  assignedTo?: string;
}

export interface RiskRating {
  riskId: string;
  likelihood: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  overallRisk: RiskLevel;
  mitigationStatus: 'none' | 'partial' | 'complete';
}

export interface RemediationAction {
  id: string;
  action: string;
  description: string;
  assignedTo?: string;
  deadline?: string;
  status: 'pending' | 'in_progress' | 'completed';
  completionNotes?: string;
}

// API response types
export interface ComplianceOverview {
  tenantName: string;
  region: string;
  frameworkName: string;
  complianceStatus: ComplianceStatus;
  lastAssessmentDate?: string;
  nextAssessmentDate?: string;
}

export interface DataRetentionSummary {
  policyName: string;
  dataType: string;
  retentionPeriodDays?: number;
  autoDelete: boolean;
  affectedRecords: number;
}

export interface SecurityEventsSummary {
  eventType: string;
  severity: RiskLevel;
  eventCount: number;
  lastOccurrence: string;
}

// Request/response types
export interface CreateDataSubjectRequestRequest {
  requestType: DSRRequestType;
  subjectEmail: string;
  requestDetails: string;
  legalBasis?: string;
}

export interface UpdateDataSubjectRequestRequest {
  status?: DSRStatus;
  assignedTo?: string;
  completionNotes?: string;
  exportedDataPath?: string;
}

export interface CreateConsentRecordRequest {
  userId: string;
  tenantId: string;
  consentType: string;
  consentStatus: boolean;
  legalBasis?: string;
  consentText: string;
  consentVersion: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface SecurityEventFilter {
  tenantId?: string;
  eventType?: string;
  severity?: RiskLevel;
  status?: SecurityEventStatus;
  dateFrom?: string;
  dateTo?: string;
  userId?: string;
}

export interface AuditLogFilter {
  tenantId?: string;
  userId?: string;
  actionType?: string;
  resourceType?: string;
  complianceEvent?: boolean;
  riskLevel?: RiskLevel;
  dateFrom?: string;
  dateTo?: string;
}

// Export all types
export type {
  Tenant,
  User,
  Opportunity,
  DraftVersion,
  SecuritySettings,
  PasswordPolicy,
  EncryptionKey,
  RetentionPolicy,
  AuditLog,
  SecurityEvent,
  BreachNotification,
  DataSubjectRequest,
  ConsentRecord,
  DataProcessingActivity,
  ComplianceFramework,
  ComplianceAssessment,
  BackupRecord,
  ComplianceOverview,
  DataRetentionSummary,
  SecurityEventsSummary,
  CreateDataSubjectRequestRequest,
  UpdateDataSubjectRequestRequest,
  CreateConsentRecordRequest,
  SecurityEventFilter,
  AuditLogFilter
};
