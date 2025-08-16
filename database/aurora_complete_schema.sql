-- Aurora Complete Database Schema
-- PostgreSQL 13+ compatible with all UX prompt tables
-- Comprehensive security, compliance, and audit capabilities

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "cron";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom ENUMs
CREATE TYPE program_type AS ENUM ('fast_track', 'vip');
CREATE TYPE participant_status AS ENUM ('enrolled', 'active', 'completed', 'dropped');
CREATE TYPE session_status AS ENUM ('scheduled', 'upcoming', 'in_progress', 'completed', 'no_show', 'rescheduled', 'cancelled');
CREATE TYPE session_type AS ENUM ('onboarding', 'weekly_checkin', 'strategy', 'troubleshooting', 'milestone_review', 'guest_speaker');
CREATE TYPE platform_type AS ENUM ('zoom', 'teams', 'google_meet', 'in_person');
CREATE TYPE event_type AS ENUM ('coaching', 'group_session', 'workshop', 'office_hours', 'milestone_review');
CREATE TYPE note_type AS ENUM ('private', 'public');
CREATE TYPE note_category AS ENUM ('progress', 'challenge', 'achievement', 'recommendation', 'general');
CREATE TYPE note_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE achievement_rarity AS ENUM ('common', 'rare', 'epic', 'legendary');
CREATE TYPE achievement_category AS ENUM ('daily', 'streak', 'milestone', 'social', 'special');
CREATE TYPE post_type AS ENUM ('update', 'question', 'celebration', 'resource', 'general');
CREATE TYPE post_status AS ENUM ('active', 'hidden', 'deleted');
CREATE TYPE comment_status AS ENUM ('active', 'hidden', 'deleted');
CREATE TYPE resource_type AS ENUM ('document', 'video', 'audio', 'link', 'template');
CREATE TYPE resource_category AS ENUM ('strategy', 'pricing', 'marketing', 'sales', 'legal', 'case_study');
CREATE TYPE resource_access AS ENUM ('public', 'participant', 'vip_only', 'coach_only');
CREATE TYPE notification_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE notification_type AS ENUM ('task_reminder', 'coaching_session', 'achievement_earned', 'community_activity', 'system_update');
CREATE TYPE coach_status AS ENUM ('active', 'inactive', 'on_leave');
CREATE TYPE cohort_status AS ENUM ('forming', 'active', 'completed', 'archived');
CREATE TYPE license_status AS ENUM ('active', 'expired', 'suspended', 'pending_renewal');
CREATE TYPE license_type AS ENUM ('basic', 'professional', 'enterprise', 'custom');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected', 'requires_changes');
CREATE TYPE suggestion_status AS ENUM ('active', 'applied', 'dismissed', 'archived');
CREATE TYPE suggestion_type AS ENUM ('content', 'pricing', 'structure', 'design', 'compliance');

-- ============================================================================
-- CORE ENTITIES
-- ============================================================================

-- Tenants (organizations)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) UNIQUE,
  industry VARCHAR(100),
  company_size VARCHAR(50),
  region VARCHAR(100),
  timezone VARCHAR(50) DEFAULT 'UTC',
  locale VARCHAR(10) DEFAULT 'en-US',
  subscription_plan VARCHAR(50) DEFAULT 'basic',
  subscription_status VARCHAR(50) DEFAULT 'active',
  subscription_expires_at TIMESTAMP,
  max_users INTEGER DEFAULT 5,
  max_opportunities INTEGER DEFAULT 100,
  compliance_requirements JSONB DEFAULT '{}',
  branding JSONB DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  email_verified BOOLEAN DEFAULT false,
  password_hash VARCHAR(255),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) CHECK (role IN ('super_admin', 'tenant_admin', 'editor', 'commenter', 'auditor', 'coach')),
  status VARCHAR(50) CHECK (status IN ('active', 'inactive', 'suspended', 'pending_verification')),
  avatar_url VARCHAR(500),
  phone VARCHAR(20),
  last_login TIMESTAMP,
  password_changed_at TIMESTAMP DEFAULT NOW(),
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP,
  two_factor_enabled BOOLEAN DEFAULT false,
  two_factor_secret VARCHAR(32),
  backup_codes JSONB DEFAULT '[]',
  gdpr_consent BOOLEAN DEFAULT false,
  gdpr_consent_date TIMESTAMP,
  data_retention_consent BOOLEAN DEFAULT true,
  marketing_consent BOOLEAN DEFAULT false,
  timezone VARCHAR(50) DEFAULT 'UTC',
  locale VARCHAR(10) DEFAULT 'en-US',
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP,
  
  UNIQUE(tenant_id, email)
);

-- Opportunities
CREATE TABLE opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  industry VARCHAR(100),
  region VARCHAR(100),
  readiness_score INTEGER CHECK (readiness_score >= 0 AND readiness_score <= 100),
  readiness_stage VARCHAR(50) CHECK (readiness_stage IN ('exploring', 'preparing', 'ready', 'negotiating', 'closed_won', 'closed_lost')),
  revenue_potential DECIMAL(12,2),
  probability_percentage INTEGER CHECK (probability_percentage >= 0 AND probability_percentage <= 100),
  expected_close_date DATE,
  actual_close_date DATE,
  lead_source VARCHAR(100),
  assigned_user_id UUID REFERENCES users(id),
  compliance_requirements JSONB DEFAULT '{}',
  data_classification VARCHAR(50) CHECK (data_classification IN ('public', 'internal', 'confidential', 'restricted')),
  tags JSONB DEFAULT '[]',
  custom_fields JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  deleted_at TIMESTAMP
);

-- Licenses
CREATE TABLE licenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE SET NULL,
  license_key VARCHAR(255) UNIQUE NOT NULL,
  license_type license_type NOT NULL,
  status license_status DEFAULT 'active',
  issued_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  max_users INTEGER DEFAULT 1,
  features JSONB DEFAULT '[]',
  restrictions JSONB DEFAULT '{}',
  pricing JSONB DEFAULT '{}',
  terms_and_conditions TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

-- ============================================================================
-- CONTENT MANAGEMENT
-- ============================================================================

-- Draft versions
CREATE TABLE draft_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  version_label VARCHAR(100),
  content_hash VARCHAR(64),
  changes_summary TEXT,
  change_type VARCHAR(50) CHECK (change_type IN ('content', 'design', 'pricing', 'compliance')),
  file_paths JSONB DEFAULT '[]',
  watermark_applied BOOLEAN DEFAULT false,
  compliance_checked BOOLEAN DEFAULT false,
  compliance_issues JSONB DEFAULT '[]',
  approval_required BOOLEAN DEFAULT false,
  is_final BOOLEAN DEFAULT false,
  retention_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  approved_at TIMESTAMP,
  approved_by UUID REFERENCES users(id),
  
  UNIQUE(opportunity_id, version_number)
);

-- Comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  draft_version_id UUID REFERENCES draft_versions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'general',
  status comment_status DEFAULT 'active',
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP,
  resolved_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Approvals
CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  draft_version_id UUID REFERENCES draft_versions(id) ON DELETE CASCADE,
  approver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status approval_status DEFAULT 'pending',
  comments TEXT,
  required_changes JSONB DEFAULT '[]',
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- BOOTCAMP SYSTEM
-- ============================================================================

-- Bootcamp participants
CREATE TABLE bootcamp_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  program_type program_type NOT NULL,
  cohort_id VARCHAR(50) NOT NULL,
  coach_id UUID REFERENCES users(id),
  enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completion_date TIMESTAMP WITH TIME ZONE,
  status participant_status DEFAULT 'enrolled',
  completion_percentage DECIMAL(5,2) DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  current_day INTEGER CHECK (current_day >= 1 AND current_day <= 30),
  current_week INTEGER CHECK (current_week >= 1 AND current_week <= 4),
  total_time_spent INTEGER DEFAULT 0 CHECK (total_time_spent >= 0),
  average_time_per_day INTEGER DEFAULT 0 CHECK (average_time_per_day >= 0),
  streak_days INTEGER DEFAULT 0 CHECK (streak_days >= 0),
  last_activity_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_program_progress CHECK (
    (program_type = 'fast_track' AND current_day IS NOT NULL AND current_week IS NULL) OR
    (program_type = 'vip' AND current_week IS NOT NULL AND current_day IS NULL)
  )
);

-- Bootcamp progress
CREATE TABLE bootcamp_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  program_day INTEGER NOT NULL CHECK (program_day >= 1 AND program_day <= 30),
  tasks_completed JSONB NOT NULL DEFAULT '[]',
  time_spent INTEGER DEFAULT 0 CHECK (time_spent >= 0),
  completion_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  coach_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bootcamp tasks
CREATE TABLE bootcamp_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_type program_type NOT NULL,
  day INTEGER NOT NULL CHECK (day >= 1 AND day <= 30),
  task_number INTEGER NOT NULL CHECK (task_number >= 1 AND task_number <= 10),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  estimated_time INTEGER NOT NULL CHECK (estimated_time > 0),
  category VARCHAR(50) NOT NULL,
  required BOOLEAN DEFAULT true,
  help_video_url VARCHAR(500),
  help_transcript TEXT,
  resources JSONB DEFAULT '[]',
  dependencies JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(program_type, day, task_number)
);

-- Coaching sessions
CREATE TABLE coaching_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  platform platform_type DEFAULT 'zoom',
  meeting_link VARCHAR(500),
  session_type session_type NOT NULL,
  status session_status DEFAULT 'scheduled',
  notes TEXT,
  coach_notes TEXT,
  participant_feedback JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- SMART SUGGESTIONS
-- ============================================================================

-- Suggestions
CREATE TABLE suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  draft_version_id UUID REFERENCES draft_versions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type suggestion_type NOT NULL,
  status suggestion_status DEFAULT 'active',
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  content_changes JSONB DEFAULT '{}',
  confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0.00 AND confidence_score <= 1.00),
  applied_at TIMESTAMP,
  applied_by UUID REFERENCES users(id),
  feedback JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Suggestion interactions
CREATE TABLE suggestion_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  suggestion_id UUID REFERENCES suggestions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL CHECK (action IN ('view', 'apply', 'dismiss', 'feedback')),
  feedback_rating INTEGER CHECK (feedback_rating >= 1 AND feedback_rating <= 5),
  feedback_text TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- NOTIFICATIONS & COMMUNICATIONS
-- ============================================================================

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  priority notification_priority DEFAULT 'medium',
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  read_at TIMESTAMP,
  action_url VARCHAR(500),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Community posts
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  type post_type DEFAULT 'general',
  title VARCHAR(255),
  content TEXT NOT NULL,
  status post_status DEFAULT 'active',
  tags JSONB DEFAULT '[]',
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Community comments
CREATE TABLE community_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES community_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status comment_status DEFAULT 'active',
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- ============================================================================
-- ACCESSIBILITY & MOBILE
-- ============================================================================

-- Accessibility preferences
CREATE TABLE accessibility_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  high_contrast_mode BOOLEAN DEFAULT false,
  reduced_motion BOOLEAN DEFAULT false,
  large_text_size BOOLEAN DEFAULT false,
  screen_reader_optimized BOOLEAN DEFAULT false,
  keyboard_navigation_only BOOLEAN DEFAULT false,
  voice_commands_enabled BOOLEAN DEFAULT false,
  audio_feedback_enabled BOOLEAN DEFAULT false,
  custom_color_scheme JSONB DEFAULT '{}',
  font_size_multiplier DECIMAL(3,2) DEFAULT 1.00 CHECK (font_size_multiplier >= 0.5 AND font_size_multiplier <= 3.0),
  animation_speed_multiplier DECIMAL(3,2) DEFAULT 1.00 CHECK (animation_speed_multiplier >= 0.1 AND animation_speed_multiplier <= 5.0),
  touch_target_size VARCHAR(20) DEFAULT 'standard' CHECK (touch_target_size IN ('small', 'standard', 'large', 'extra-large')),
  haptic_feedback_enabled BOOLEAN DEFAULT true,
  orientation_lock VARCHAR(20) DEFAULT 'auto' CHECK (orientation_lock IN ('auto', 'portrait', 'landscape')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Mobile device preferences
CREATE TABLE mobile_device_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_id VARCHAR(255) UNIQUE,
  device_type VARCHAR(50) NOT NULL,
  screen_resolution VARCHAR(50),
  screen_density DECIMAL(4,2),
  touch_support BOOLEAN DEFAULT false,
  haptic_support BOOLEAN DEFAULT false,
  gyroscope_support BOOLEAN DEFAULT false,
  accelerometer_support BOOLEAN DEFAULT false,
  preferred_breakpoint VARCHAR(20) DEFAULT 'mobile',
  last_used_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Voice command patterns
CREATE TABLE voice_command_patterns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  command_pattern VARCHAR(255) NOT NULL,
  success_count INTEGER DEFAULT 0,
  failure_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- AUDIT & COMPLIANCE
-- ============================================================================

-- Audit logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID,
  old_values JSONB DEFAULT '{}',
  new_values JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  compliance_event BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Data retention policies
CREATE TABLE retention_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  entity_type VARCHAR(50) NOT NULL,
  retention_period_days INTEGER NOT NULL,
  archive_before_delete BOOLEAN DEFAULT true,
  compliance_required BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- PERFORMANCE MONITORING
-- ============================================================================

-- Performance metrics
CREATE TABLE performance_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  metric_name VARCHAR(100) NOT NULL,
  metric_value DECIMAL(10,4) NOT NULL,
  metric_unit VARCHAR(20),
  tags JSONB DEFAULT '{}',
  recorded_at TIMESTAMP DEFAULT NOW()
);

-- Performance alerts
CREATE TABLE performance_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  message TEXT NOT NULL,
  metric_name VARCHAR(100),
  threshold_value DECIMAL(10,4),
  current_value DECIMAL(10,4),
  acknowledged BOOLEAN DEFAULT false,
  acknowledged_at TIMESTAMP,
  acknowledged_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Core entity indexes
CREATE INDEX idx_users_tenant_email ON users(tenant_id, email);
CREATE INDEX idx_users_role_status ON users(role, status);
CREATE INDEX idx_users_tenant_role ON users(tenant_id, role);
CREATE INDEX idx_opportunities_tenant ON opportunities(tenant_id);
CREATE INDEX idx_opportunities_stage ON opportunities(readiness_stage);
CREATE INDEX idx_opportunities_assigned ON opportunities(assigned_user_id);
CREATE INDEX idx_opportunities_created_by ON opportunities(created_by);
CREATE INDEX idx_licenses_tenant ON licenses(tenant_id);
CREATE INDEX idx_licenses_opportunity ON licenses(opportunity_id);
CREATE INDEX idx_licenses_status ON licenses(status);

-- Content management indexes
CREATE INDEX idx_draft_versions_opportunity ON draft_versions(opportunity_id);
CREATE INDEX idx_draft_versions_created_by ON draft_versions(created_by);
CREATE INDEX idx_comments_opportunity ON comments(opportunity_id);
CREATE INDEX idx_comments_user ON comments(user_id);
CREATE INDEX idx_comments_parent ON comments(parent_comment_id);
CREATE INDEX idx_approvals_opportunity ON approvals(opportunity_id);
CREATE INDEX idx_approvals_approver ON approvals(approver_id);
CREATE INDEX idx_approvals_status ON approvals(status);

-- Bootcamp indexes
CREATE INDEX idx_bootcamp_participants_user ON bootcamp_participants(user_id);
CREATE INDEX idx_bootcamp_participants_tenant ON bootcamp_participants(tenant_id);
CREATE INDEX idx_bootcamp_participants_coach ON bootcamp_participants(coach_id);
CREATE INDEX idx_bootcamp_progress_participant ON bootcamp_progress(participant_id);
CREATE INDEX idx_bootcamp_tasks_program ON bootcamp_tasks(program_type, day);
CREATE INDEX idx_coaching_sessions_participant ON coaching_sessions(participant_id);
CREATE INDEX idx_coaching_sessions_coach ON coaching_sessions(coach_id);

-- Suggestion indexes
CREATE INDEX idx_suggestions_opportunity ON suggestions(opportunity_id);
CREATE INDEX idx_suggestions_user ON suggestions(user_id);
CREATE INDEX idx_suggestions_type_status ON suggestions(type, status);
CREATE INDEX idx_suggestion_interactions_suggestion ON suggestion_interactions(suggestion_id);
CREATE INDEX idx_suggestion_interactions_user ON suggestion_interactions(user_id);

-- Notification indexes
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_tenant ON notifications(tenant_id);
CREATE INDEX idx_notifications_type_priority ON notifications(type, priority);
CREATE INDEX idx_notifications_read ON notifications(user_id, read_at);
CREATE INDEX idx_community_posts_user ON community_posts(user_id);
CREATE INDEX idx_community_posts_tenant ON community_posts(tenant_id);
CREATE INDEX idx_community_posts_type_status ON community_posts(type, status);

-- Accessibility indexes
CREATE INDEX idx_accessibility_preferences_user ON accessibility_preferences(user_id);
CREATE INDEX idx_mobile_device_preferences_user ON mobile_device_preferences(user_id);
CREATE INDEX idx_voice_command_patterns_user ON voice_command_patterns(user_id);

-- Audit and performance indexes
CREATE INDEX idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_performance_metrics_tenant ON performance_metrics(tenant_id);
CREATE INDEX idx_performance_metrics_name ON performance_metrics(metric_name);
CREATE INDEX idx_performance_metrics_recorded ON performance_metrics(recorded_at);
CREATE INDEX idx_performance_alerts_tenant ON performance_alerts(tenant_id);
CREATE INDEX idx_performance_alerts_severity ON performance_alerts(severity);

-- Full-text search indexes
CREATE INDEX idx_opportunities_title_description ON opportunities USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_suggestions_title_description ON suggestions USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_community_posts_title_content ON community_posts USING gin(to_tsvector('english', COALESCE(title, '') || ' ' || content));

-- ============================================================================
-- CONSTRAINTS & VALIDATIONS
-- ============================================================================

-- Add foreign key constraints
ALTER TABLE users ADD CONSTRAINT fk_users_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE opportunities ADD CONSTRAINT fk_opportunities_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE opportunities ADD CONSTRAINT fk_opportunities_assigned_user FOREIGN KEY (assigned_user_id) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE opportunities ADD CONSTRAINT fk_opportunities_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE opportunities ADD CONSTRAINT fk_opportunities_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- Add check constraints
ALTER TABLE opportunities ADD CONSTRAINT chk_opportunities_readiness_score CHECK (readiness_score >= 0 AND readiness_score <= 100);
ALTER TABLE opportunities ADD CONSTRAINT chk_opportunities_probability CHECK (probability_percentage >= 0 AND probability_percentage <= 100);
ALTER TABLE bootcamp_participants ADD CONSTRAINT chk_bootcamp_completion_percentage CHECK (completion_percentage >= 0 AND completion_percentage <= 100);
ALTER TABLE suggestions ADD CONSTRAINT chk_suggestions_confidence CHECK (confidence_score >= 0.00 AND confidence_score <= 1.00);

-- ============================================================================
-- TRIGGERS FOR AUTOMATION
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_opportunities_updated_at BEFORE UPDATE ON opportunities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_draft_versions_updated_at BEFORE UPDATE ON draft_versions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_approvals_updated_at BEFORE UPDATE ON approvals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_participants_updated_at BEFORE UPDATE ON bootcamp_participants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_progress_updated_at BEFORE UPDATE ON bootcamp_progress FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_tasks_updated_at BEFORE UPDATE ON bootcamp_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coaching_sessions_updated_at BEFORE UPDATE ON coaching_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_suggestions_updated_at BEFORE UPDATE ON suggestions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_community_posts_updated_at BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_community_comments_updated_at BEFORE UPDATE ON community_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_accessibility_preferences_updated_at BEFORE UPDATE ON accessibility_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_retention_policies_updated_at BEFORE UPDATE ON retention_policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Active opportunities view
CREATE VIEW active_opportunities AS
SELECT 
  o.*,
  u.first_name || ' ' || u.last_name as assigned_user_name,
  t.name as tenant_name
FROM opportunities o
JOIN users u ON o.assigned_user_id = u.id
JOIN tenants t ON o.tenant_id = t.id
WHERE o.deleted_at IS NULL 
  AND o.readiness_stage NOT IN ('closed_won', 'closed_lost');

-- User dashboard view
CREATE VIEW user_dashboard AS
SELECT 
  u.id,
  u.first_name,
  u.last_name,
  u.email,
  u.role,
  t.name as tenant_name,
  COUNT(DISTINCT o.id) as total_opportunities,
  COUNT(DISTINCT CASE WHEN o.readiness_stage = 'ready' THEN o.id END) as ready_opportunities,
  COUNT(DISTINCT CASE WHEN o.readiness_stage = 'negotiating' THEN o.id END) as negotiating_opportunities
FROM users u
JOIN tenants t ON u.tenant_id = t.id
LEFT JOIN opportunities o ON u.id = o.assigned_user_id AND o.deleted_at IS NULL
WHERE u.deleted_at IS NULL
GROUP BY u.id, u.first_name, u.last_name, u.email, u.role, t.name;

-- Bootcamp progress summary view
CREATE VIEW bootcamp_progress_summary AS
SELECT 
  bp.id,
  u.first_name || ' ' || u.last_name as participant_name,
  t.name as tenant_name,
  bp.program_type,
  bp.cohort_id,
  bp.status,
  bp.completion_percentage,
  bp.current_day,
  bp.current_week,
  bp.streak_days,
  bp.last_activity_date,
  u.first_name || ' ' || u.last_name as coach_name
FROM bootcamp_participants bp
JOIN users u ON bp.user_id = u.id
JOIN tenants t ON bp.tenant_id = t.id
LEFT JOIN users u2 ON bp.coach_id = u2.id
WHERE u.deleted_at IS NULL;

-- Performance metrics summary view
CREATE VIEW performance_metrics_summary AS
SELECT 
  metric_name,
  AVG(metric_value) as avg_value,
  MIN(metric_value) as min_value,
  MAX(metric_value) as max_value,
  COUNT(*) as sample_count,
  DATE_TRUNC('hour', recorded_at) as hour_bucket
FROM performance_metrics
WHERE recorded_at >= NOW() - INTERVAL '24 hours'
GROUP BY metric_name, DATE_TRUNC('hour', recorded_at)
ORDER BY hour_bucket DESC, metric_name;

-- ============================================================================
-- GRANTS & PERMISSIONS
-- ============================================================================

-- Create application user
CREATE USER aurora_app WITH PASSWORD 'aurora_app_password_2024';

-- Grant necessary permissions
GRANT CONNECT ON DATABASE aurora TO aurora_app;
GRANT USAGE ON SCHEMA public TO aurora_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO aurora_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO aurora_app;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO aurora_app;

-- Grant permissions on future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO aurora_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO aurora_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO aurora_app;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE tenants IS 'Organizations using the Aurora platform';
COMMENT ON TABLE users IS 'Users within each tenant organization';
COMMENT ON TABLE opportunities IS 'Business opportunities being pursued';
COMMENT ON TABLE licenses IS 'Licenses issued to tenants';
COMMENT ON TABLE draft_versions IS 'Different versions of opportunity documents';
COMMENT ON TABLE comments IS 'Comments on opportunities and draft versions';
COMMENT ON TABLE approvals IS 'Approval workflow for draft versions';
COMMENT ON TABLE bootcamp_participants IS 'Users enrolled in bootcamp programs';
COMMENT ON TABLE bootcamp_progress IS 'Daily progress tracking for bootcamp participants';
COMMENT ON TABLE bootcamp_tasks IS 'Tasks available in bootcamp programs';
COMMENT ON TABLE coaching_sessions IS 'Scheduled coaching sessions';
COMMENT ON TABLE suggestions IS 'AI-generated suggestions for opportunities';
COMMENT ON TABLE notifications IS 'System notifications for users';
COMMENT ON TABLE community_posts IS 'Community discussion posts';
COMMENT ON TABLE accessibility_preferences IS 'User accessibility settings';
COMMENT ON TABLE audit_logs IS 'Audit trail for compliance and security';
COMMENT ON TABLE performance_metrics IS 'System performance monitoring data';
COMMENT ON TABLE performance_alerts IS 'Performance threshold alerts';

-- ============================================================================
-- SCHEMA VERSION
-- ============================================================================

-- Create schema version table
CREATE TABLE schema_version (
  id SERIAL PRIMARY KEY,
  version VARCHAR(20) NOT NULL,
  applied_at TIMESTAMP DEFAULT NOW(),
  description TEXT
);

-- Insert current version
INSERT INTO schema_version (version, description) VALUES ('1.0.0', 'Initial Aurora complete database schema');

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE 'Aurora database schema created successfully!';
  RAISE NOTICE 'Total tables created: %', (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public');
  RAISE NOTICE 'Total indexes created: %', (SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'public');
  RAISE NOTICE 'Schema version: 1.0.0';
END $$;
