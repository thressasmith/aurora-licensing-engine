-- Migration: 012_final_setup.sql
-- Description: Final database setup with permissions and documentation
-- Version: 1.0.0
-- Date: 2024-01-01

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
-- FINAL SCHEMA VERSION
-- ============================================================================

-- Update to final version
INSERT INTO schema_version (version, description) VALUES ('1.0.0', 'Aurora database setup complete');

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE 'Aurora database setup completed successfully!';
  RAISE NOTICE 'Total tables created: %', (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public');
  RAISE NOTICE 'Total indexes created: %', (SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'public');
  RAISE NOTICE 'Total views created: %', (SELECT COUNT(*) FROM information_schema.views WHERE table_schema = 'public');
  RAISE NOTICE 'Schema version: 1.0.0';
  RAISE NOTICE 'Database is ready for use!';
END $$;
