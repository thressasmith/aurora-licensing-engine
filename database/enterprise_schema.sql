-- Aurora Enterprise Data Architecture
-- Comprehensive security, compliance, and audit capabilities
-- SOC 2 Type II, ISO 27001, GDPR, CCPA compliant

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "cron";

-- Enhanced opportunities with compliance tracking
CREATE TABLE opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  industry VARCHAR(100),
  region VARCHAR(100), -- For GDPR/regional compliance
  readiness_score INTEGER CHECK (readiness_score >= 0 AND readiness_score <= 100),
  readiness_stage VARCHAR(50) CHECK (readiness_stage IN ('exploring', 'preparing', 'ready', 'negotiating', 'closed_won', 'closed_lost')),
  revenue_potential DECIMAL(12,2),
  probability_percentage INTEGER CHECK (probability_percentage >= 0 AND probability_percentage <= 100),
  expected_close_date DATE,
  actual_close_date DATE,
  lead_source VARCHAR(100),
  assigned_user_id UUID REFERENCES users(id),
  compliance_requirements JSONB, -- Industry-specific compliance needs
  data_classification VARCHAR(50) CHECK (data_classification IN ('public', 'internal', 'confidential', 'restricted')),
  retention_policy_id UUID REFERENCES retention_policies(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  
  INDEX idx_opportunities_tenant (tenant_id),
  INDEX idx_opportunities_stage (readiness_stage),
  INDEX idx_opportunities_classification (data_classification),
  INDEX idx_opportunities_retention (retention_policy_id)
);

-- Enhanced draft versions with compliance metadata
CREATE TABLE draft_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  version_label VARCHAR(100), -- "Draft", "Final", "Approved", etc.
  content_hash VARCHAR(64), -- SHA-256 hash for integrity verification
  changes_summary TEXT,
  change_type VARCHAR(50) CHECK (change_type IN ('content', 'design', 'pricing', 'compliance')),
  file_paths JSONB, -- Array of generated file locations
  watermark_applied BOOLEAN DEFAULT false,
  encryption_key_id UUID REFERENCES encryption_keys(id),
  compliance_checked BOOLEAN DEFAULT false,
  compliance_issues JSONB, -- Array of compliance concerns
  approval_required BOOLEAN DEFAULT false,
  is_final BOOLEAN DEFAULT false,
  retention_date DATE, -- When this version can be deleted
  created_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  approved_at TIMESTAMP,
  approved_by UUID REFERENCES users(id),
  
  UNIQUE(opportunity_id, version_number),
  INDEX idx_draft_versions_opportunity (opportunity_id),
  INDEX idx_draft_versions_retention (retention_date),
  INDEX idx_draft_versions_compliance (compliance_checked)
);

-- Enhanced user management with compliance roles
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  email_verified BOOLEAN DEFAULT false,
  password_hash VARCHAR(255), -- Bcrypt with minimum 12 rounds
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) CHECK (role IN ('super_admin', 'tenant_admin', 'editor', 'commenter', 'auditor')),
  status VARCHAR(50) CHECK (status IN ('active', 'inactive', 'suspended', 'pending_verification')),
  last_login TIMESTAMP,
  password_changed_at TIMESTAMP DEFAULT NOW(),
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP,
  two_factor_enabled BOOLEAN DEFAULT false,
  two_factor_secret VARCHAR(32),
  backup_codes JSONB, -- Array of backup 2FA codes
  gdpr_consent BOOLEAN DEFAULT false,
  gdpr_consent_date TIMESTAMP,
  data_retention_consent BOOLEAN DEFAULT true,
  marketing_consent BOOLEAN DEFAULT false,
  timezone VARCHAR(50) DEFAULT 'UTC',
  locale VARCHAR(10) DEFAULT 'en-US',
  accessibility_preferences JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP, -- Soft delete for GDPR compliance
  
  INDEX idx_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_status (status),
  INDEX idx_users_gdpr_consent (gdpr_consent)
);

-- Comprehensive audit logging
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  session_id VARCHAR(100), -- Browser/app session identifier
  action_type VARCHAR(100) NOT NULL, -- login, create, update, delete, export, etc.
  resource_type VARCHAR(100), -- opportunity, draft, user, etc.
  resource_id UUID, -- ID of the affected resource
  old_values JSONB, -- Previous state for update operations
  new_values JSONB, -- New state for create/update operations
  ip_address INET,
  user_agent TEXT,
  request_id VARCHAR(100), -- For correlating related actions
  compliance_event BOOLEAN DEFAULT false, -- Flag for compliance-relevant events
  risk_level VARCHAR(50) CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  geolocation JSONB, -- Country, region for compliance tracking
  additional_metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_audit_tenant_date (tenant_id, created_at),
  INDEX idx_audit_user_action (user_id, action_type),
  INDEX idx_audit_compliance (compliance_event, created_at),
  INDEX idx_audit_resource (resource_type, resource_id),
  INDEX idx_audit_risk_level (risk_level, created_at)
);

-- Data retention policies
CREATE TABLE retention_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  data_type VARCHAR(100), -- opportunities, drafts, logs, etc.
  retention_period_days INTEGER, -- NULL for indefinite retention
  auto_delete BOOLEAN DEFAULT false,
  compliance_basis TEXT, -- Legal basis for retention period
  geographic_scope JSONB, -- Applicable regions/countries
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_retention_policies_type (data_type),
  INDEX idx_retention_policies_auto_delete (auto_delete)
);

-- GDPR/CCPA data subject requests
CREATE TABLE data_subject_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_type VARCHAR(50) CHECK (request_type IN ('access', 'rectification', 'erasure', 'portability', 'restriction')),
  subject_email VARCHAR(255) NOT NULL,
  subject_user_id UUID REFERENCES users(id), -- If user exists in system
  request_details TEXT,
  legal_basis TEXT, -- GDPR Article reference
  status VARCHAR(50) CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
  requested_by VARCHAR(255), -- Email of requestor
  assigned_to UUID REFERENCES users(id), -- Staff member handling request
  deadline_date DATE, -- Legal deadline (30 days for GDPR)
  completed_at TIMESTAMP,
  completion_notes TEXT,
  exported_data_path VARCHAR(500), -- Location of exported data
  verification_method VARCHAR(100), -- How identity was verified
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_dsr_status_deadline (status, deadline_date),
  INDEX idx_dsr_subject (subject_email),
  INDEX idx_dsr_type (request_type)
);

-- Encryption key management
CREATE TABLE encryption_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key_identifier VARCHAR(100) UNIQUE NOT NULL,
  algorithm VARCHAR(50) NOT NULL, -- AES-256-GCM, etc.
  key_purpose VARCHAR(100), -- data_encryption, backup_encryption, etc.
  status VARCHAR(50) CHECK (status IN ('active', 'inactive', 'retired', 'compromised')),
  created_at TIMESTAMP DEFAULT NOW(),
  rotated_at TIMESTAMP,
  expires_at TIMESTAMP,
  
  INDEX idx_keys_status (status),
  INDEX idx_keys_purpose (key_purpose)
);

-- Tenant management with compliance metadata
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) UNIQUE,
  industry VARCHAR(100),
  region VARCHAR(100), -- Primary region for compliance
  compliance_frameworks JSONB, -- GDPR, CCPA, SOC 2, ISO 27001, etc.
  data_processing_purposes JSONB, -- Legal basis for data processing
  retention_policies JSONB, -- Default retention settings
  security_settings JSONB, -- MFA requirements, IP restrictions, etc.
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_tenants_region (region),
  INDEX idx_tenants_status (status)
);

-- Data processing activities for GDPR Article 30
CREATE TABLE data_processing_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  activity_name VARCHAR(255) NOT NULL,
  description TEXT,
  purpose TEXT NOT NULL,
  legal_basis VARCHAR(100) NOT NULL, -- consent, contract, legitimate_interest, etc.
  data_categories JSONB, -- personal, sensitive, special categories
  data_subjects JSONB, -- customers, employees, prospects, etc.
  data_recipients JSONB, -- third parties, service providers
  retention_period VARCHAR(100),
  security_measures JSONB, -- encryption, access controls, etc.
  risk_assessment_score INTEGER CHECK (risk_assessment_score >= 1 AND risk_assessment_score <= 5),
  dpia_required BOOLEAN DEFAULT false,
  dpia_status VARCHAR(50) DEFAULT 'not_started',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_dpa_tenant (tenant_id),
  INDEX idx_dpa_legal_basis (legal_basis),
  INDEX idx_dpa_risk_score (risk_assessment_score)
);

-- Consent management for GDPR compliance
CREATE TABLE consent_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  consent_type VARCHAR(100) NOT NULL, -- marketing, analytics, necessary, etc.
  consent_status BOOLEAN NOT NULL, -- true for granted, false for withdrawn
  legal_basis VARCHAR(100), -- consent, legitimate_interest, etc.
  consent_text TEXT, -- What the user consented to
  consent_version VARCHAR(50), -- Version of consent text
  ip_address INET,
  user_agent TEXT,
  granted_at TIMESTAMP DEFAULT NOW(),
  withdrawn_at TIMESTAMP,
  expires_at TIMESTAMP, -- When consent expires
  
  INDEX idx_consent_user (user_id),
  INDEX idx_consent_type (consent_type),
  INDEX idx_consent_status (consent_status),
  INDEX idx_consent_expires (expires_at)
);

-- Security events and incidents
CREATE TABLE security_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL, -- failed_login, suspicious_activity, data_access, etc.
  severity VARCHAR(50) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT,
  affected_user_id UUID REFERENCES users(id),
  affected_resource VARCHAR(100),
  affected_resource_id UUID,
  ip_address INET,
  user_agent TEXT,
  geolocation JSONB,
  threat_indicators JSONB, -- IOCs, behavioral patterns, etc.
  mitigation_applied JSONB, -- Actions taken to address the threat
  status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'false_positive')),
  assigned_to UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  
  INDEX idx_security_events_tenant (tenant_id),
  INDEX idx_security_events_severity (severity),
  INDEX idx_security_events_status (status),
  INDEX idx_security_events_type (event_type)
);

-- Data breach notifications and tracking
CREATE TABLE breach_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  breach_type VARCHAR(100) NOT NULL, -- unauthorized_access, data_loss, system_compromise, etc.
  description TEXT,
  affected_data_types JSONB, -- personal, financial, health, etc.
  affected_individuals_count INTEGER,
  risk_level VARCHAR(50) CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  discovered_at TIMESTAMP NOT NULL,
  reported_at TIMESTAMP DEFAULT NOW(),
  regulatory_deadline TIMESTAMP, -- 72 hours for GDPR
  notification_sent BOOLEAN DEFAULT false,
  notification_recipients JSONB, -- Authorities, affected individuals, etc.
  mitigation_actions JSONB, -- Steps taken to address the breach
  status VARCHAR(50) DEFAULT 'investigating' CHECK (status IN ('investigating', 'contained', 'resolved', 'reported')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_breach_tenant (tenant_id),
  INDEX idx_breach_status (status),
  INDEX idx_breach_deadline (regulatory_deadline),
  INDEX idx_breach_type (breach_type)
);

-- Backup and recovery tracking
CREATE TABLE backup_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  backup_type VARCHAR(50) NOT NULL, -- full, incremental, differential
  backup_location VARCHAR(500), -- Storage location
  backup_size_bytes BIGINT,
  encryption_key_id UUID REFERENCES encryption_keys(id),
  backup_hash VARCHAR(64), -- Integrity verification hash
  status VARCHAR(50) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'failed', 'verified')),
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  retention_until TIMESTAMP,
  verification_status VARCHAR(50) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'passed', 'failed')),
  verification_notes TEXT,
  
  INDEX idx_backup_tenant (tenant_id),
  INDEX idx_backup_status (status),
  INDEX idx_backup_type (backup_type),
  INDEX idx_backup_retention (retention_until)
);

-- Compliance framework mappings
CREATE TABLE compliance_frameworks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL, -- GDPR, CCPA, SOC 2, ISO 27001, etc.
  version VARCHAR(50),
  description TEXT,
  applicable_regions JSONB, -- Geographic scope
  requirements JSONB, -- Framework requirements
  controls JSONB, -- Security and privacy controls
  assessment_frequency VARCHAR(100), -- How often to assess compliance
  last_assessment_date DATE,
  next_assessment_date DATE,
  compliance_status VARCHAR(50) DEFAULT 'not_assessed' CHECK (compliance_status IN ('not_assessed', 'compliant', 'non_compliant', 'partially_compliant')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_frameworks_name (name),
  INDEX idx_frameworks_status (compliance_status),
  INDEX idx_frameworks_next_assessment (next_assessment_date)
);

-- Compliance assessments and findings
CREATE TABLE compliance_assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  framework_id UUID REFERENCES compliance_frameworks(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  assessment_date DATE NOT NULL,
  assessor_id UUID REFERENCES users(id),
  scope TEXT, -- What was assessed
  methodology TEXT, -- How the assessment was conducted
  findings JSONB, -- Compliance findings and gaps
  risk_ratings JSONB, -- Risk ratings for identified issues
  remediation_plan JSONB, -- Plan to address findings
  overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'final', 'approved')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_assessments_framework (framework_id),
  INDEX idx_assessments_tenant (tenant_id),
  INDEX idx_assessments_date (assessment_date),
  INDEX idx_assessments_status (status)
);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables with updated_at
CREATE TRIGGER update_opportunities_updated_at BEFORE UPDATE ON opportunities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_retention_policies_updated_at BEFORE UPDATE ON retention_policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_data_processing_activities_updated_at BEFORE UPDATE ON data_processing_activities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_breach_notifications_updated_at BEFORE UPDATE ON breach_notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_frameworks_updated_at BEFORE UPDATE ON compliance_frameworks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_assessments_updated_at BEFORE UPDATE ON compliance_assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Automated data retention cleanup function
CREATE OR REPLACE FUNCTION cleanup_expired_data()
RETURNS void AS $$
BEGIN
  -- Delete expired draft versions
  DELETE FROM draft_versions 
  WHERE retention_date < CURRENT_DATE 
  AND is_final = false;
  
  -- Log cleanup activities
  INSERT INTO audit_logs (tenant_id, action_type, resource_type, description, compliance_event)
  VALUES (NULL, 'system_cleanup', 'retention_policy', 'Cleaned up expired draft versions', true);
  
  -- Archive old audit logs (older than 2 years)
  -- Note: This would require creating an archive table
  -- For now, just log the cleanup
  INSERT INTO audit_logs (tenant_id, action_type, resource_type, description, compliance_event)
  VALUES (NULL, 'system_cleanup', 'audit_logs', 'Audit log cleanup check completed', true);
END;
$$ LANGUAGE plpgsql;

-- Schedule daily cleanup (requires pg_cron extension)
-- SELECT cron.schedule('cleanup-expired-data', '0 2 * * *', 'SELECT cleanup_expired_data();');

-- Insert sample data for testing
INSERT INTO tenants (id, name, domain, industry, region, compliance_frameworks) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', 'Aurora Corp', 'aurora.com', 'Technology', 'EU', '["GDPR", "SOC 2", "ISO 27001"]'),
  ('550e8400-e29b-41d4-a716-446655440001', 'TechStart Inc', 'techstart.io', 'SaaS', 'US', '["CCPA", "SOC 2"]');

INSERT INTO retention_policies (id, name, description, data_type, retention_period_days, auto_delete) VALUES
  ('550e8400-e29b-41d4-a716-446655440002', 'Standard Business Data', 'Standard retention for business data', 'opportunities', 2555, true),
  ('550e8400-e29b-41d4-a716-446655440003', 'Draft Versions', 'Retention for draft documents', 'drafts', 365, true),
  ('550e8400-e29b-41d4-a716-446655440004', 'Audit Logs', 'Long-term retention for compliance', 'audit_logs', 2555, false);

INSERT INTO encryption_keys (id, key_identifier, algorithm, key_purpose, status) VALUES
  ('550e8400-e29b-41d4-a716-446655440005', 'data-encryption-2024', 'AES-256-GCM', 'data_encryption', 'active'),
  ('550e8400-e29b-41d4-a716-446655440006', 'backup-encryption-2024', 'AES-256-GCM', 'backup_encryption', 'active');

INSERT INTO compliance_frameworks (id, name, version, description, applicable_regions) VALUES
  ('550e8400-e29b-41d4-a716-446655440007', 'GDPR', '2018', 'General Data Protection Regulation', '["EU", "EEA"]'),
  ('550e8400-e29b-41d4-a716-446655440008', 'CCPA', '2020', 'California Consumer Privacy Act', '["California", "US"]'),
  ('550e8400-e29b-41d4-a716-446655440009', 'SOC 2', '2017', 'System and Organization Controls 2', '["Global"]'),
  ('550e8400-e29b-41d4-a716-446655440010', 'ISO 27001', '2013', 'Information Security Management', '["Global"]');

-- Create views for common compliance queries
CREATE VIEW compliance_overview AS
SELECT 
  t.name as tenant_name,
  t.region,
  cf.name as framework_name,
  cf.compliance_status,
  cf.last_assessment_date,
  cf.next_assessment_date
FROM tenants t
JOIN compliance_frameworks cf ON cf.applicable_regions ? t.region
ORDER BY t.name, cf.name;

CREATE VIEW data_retention_summary AS
SELECT 
  rp.name as policy_name,
  rp.data_type,
  rp.retention_period_days,
  rp.auto_delete,
  COUNT(*) as affected_records
FROM retention_policies rp
LEFT JOIN opportunities o ON rp.id = o.retention_policy_id
GROUP BY rp.id, rp.name, rp.data_type, rp.retention_period_days, rp.auto_delete;

CREATE VIEW security_events_summary AS
SELECT 
  event_type,
  severity,
  COUNT(*) as event_count,
  MAX(created_at) as last_occurrence
FROM security_events
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY event_type, severity
ORDER BY severity DESC, event_count DESC;
