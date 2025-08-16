-- Migration: 010_indexes_constraints.sql
-- Description: Create indexes and constraints
-- Version: 1.0.0
-- Date: 2024-01-01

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

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.9', 'Indexes and constraints created');
