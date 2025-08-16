-- Migration: 011_triggers_views.sql
-- Description: Create triggers, views, and functions
-- Version: 1.0.0
-- Date: 2024-01-01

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
  u2.first_name || ' ' || u2.last_name as coach_name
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

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.10', 'Triggers, views, and functions created');
