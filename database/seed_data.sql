-- Aurora Database Seed Data
-- Sample data for testing and development
-- Run this after all migrations are complete

-- ============================================================================
-- SAMPLE TENANTS
-- ============================================================================

INSERT INTO tenants (id, name, domain, industry, company_size, region, subscription_plan, max_users, max_opportunities) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'TechCorp Solutions', 'techcorp.com', 'Technology', '100-500', 'North America', 'enterprise', 50, 1000),
('550e8400-e29b-41d4-a716-446655440002', 'HealthFirst Medical', 'healthfirst.com', 'Healthcare', '50-100', 'Europe', 'professional', 25, 500),
('550e8400-e29b-41d4-a716-446655440003', 'GreenEnergy Co', 'greenenergy.com', 'Energy', '500-1000', 'Asia Pacific', 'enterprise', 100, 2000),
('550e8400-e29b-41d4-a716-446655440004', 'StartupXYZ', 'startupxyz.com', 'SaaS', '10-50', 'North America', 'basic', 10, 100),
('550e8400-e29b-41d4-a716-446655440005', 'Global Manufacturing', 'globalmfg.com', 'Manufacturing', '1000+', 'Global', 'enterprise', 200, 5000);

-- ============================================================================
-- SAMPLE USERS
-- ============================================================================

INSERT INTO users (id, tenant_id, email, first_name, last_name, role, status, avatar_url, phone) VALUES
-- TechCorp Users
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'john.doe@techcorp.com', 'John', 'Doe', 'tenant_admin', 'active', 'https://example.com/avatars/john.jpg', '+1-555-0101'),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'jane.smith@techcorp.com', 'Jane', 'Smith', 'editor', 'active', 'https://example.com/avatars/jane.jpg', '+1-555-0102'),
('660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'mike.coach@techcorp.com', 'Mike', 'Johnson', 'coach', 'active', 'https://example.com/avatars/mike.jpg', '+1-555-0103'),

-- HealthFirst Users
('660e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'dr.brown@healthfirst.com', 'Dr. Sarah', 'Brown', 'tenant_admin', 'active', 'https://example.com/avatars/sarah.jpg', '+44-20-1234-5678'),
('660e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440002', 'nurse.wilson@healthfirst.com', 'Nurse', 'Wilson', 'editor', 'active', 'https://example.com/avatars/nurse.jpg', '+44-20-1234-5679'),

-- GreenEnergy Users
('660e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440003', 'ceo@greenenergy.com', 'CEO', 'Chen', 'tenant_admin', 'active', 'https://example.com/avatars/ceo.jpg', '+61-2-9876-5432'),

-- StartupXYZ Users
('660e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440004', 'founder@startupxyz.com', 'Alex', 'Founder', 'tenant_admin', 'active', 'https://example.com/avatars/alex.jpg', '+1-555-0104');

-- ============================================================================
-- SAMPLE OPPORTUNITIES
-- ============================================================================

INSERT INTO opportunities (id, tenant_id, title, description, industry, region, readiness_score, readiness_stage, revenue_potential, probability_percentage, expected_close_date, assigned_user_id, created_by) VALUES
-- TechCorp Opportunities
('770e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'Enterprise Cloud Migration', 'Large-scale cloud infrastructure migration for Fortune 500 company', 'Technology', 'North America', 85, 'ready', 500000.00, 75, '2024-06-30', '660e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001'),
('770e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'AI-Powered Analytics Platform', 'Development of machine learning analytics solution for retail sector', 'Technology', 'North America', 65, 'preparing', 300000.00, 60, '2024-08-15', '660e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001'),
('770e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'Cybersecurity Assessment', 'Comprehensive security audit and penetration testing services', 'Technology', 'North America', 90, 'negotiating', 150000.00, 85, '2024-05-20', '660e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001'),

-- HealthFirst Opportunities
('770e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'Hospital Management System', 'Integrated patient care and administrative management platform', 'Healthcare', 'Europe', 70, 'preparing', 400000.00, 65, '2024-09-30', '660e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440004'),
('770e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440002', 'Telemedicine Platform', 'Remote consultation and patient monitoring system', 'Healthcare', 'Europe', 80, 'ready', 250000.00, 70, '2024-07-15', '660e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440004'),

-- GreenEnergy Opportunities
('770e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440003', 'Solar Farm Management', 'IoT-based monitoring and optimization system for solar installations', 'Energy', 'Asia Pacific', 75, 'preparing', 800000.00, 70, '2024-10-31', '660e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440006'),

-- StartupXYZ Opportunities
('770e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440004', 'MVP Development', 'Minimum viable product for B2B SaaS platform', 'SaaS', 'North America', 45, 'exploring', 50000.00, 40, '2024-12-31', '660e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440007');

-- ============================================================================
-- SAMPLE DRAFT VERSIONS
-- ============================================================================

INSERT INTO draft_versions (id, opportunity_id, version_number, version_label, changes_summary, change_type, is_final, created_by) VALUES
('880e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', 1, 'Initial Draft', 'Initial proposal structure and pricing', 'content', false, '660e8400-e29b-41d4-a716-446655440001'),
('880e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440001', 2, 'Revised Draft', 'Updated technical specifications and timeline', 'content', false, '660e8400-e29b-41d4-a716-446655440001'),
('880e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440001', 3, 'Final Proposal', 'Final version with all stakeholder feedback incorporated', 'content', true, '660e8400-e29b-41d4-a716-446655440001'),
('880e8400-e29b-41d4-a716-446655440004', '770e8400-e29b-41d4-a716-446655440004', 1, 'Initial Draft', 'Basic system architecture and feature set', 'content', false, '660e8400-e29b-41d4-a716-446655440004');

-- ============================================================================
-- SAMPLE COMMENTS
-- ============================================================================

INSERT INTO comments (id, opportunity_id, draft_version_id, user_id, content, type, is_resolved) VALUES
('990e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440002', 'Need to clarify the migration timeline and rollback strategy', 'feedback', false),
('990e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'Good point, I will add a detailed migration plan section', 'response', true),
('990e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440004', '880e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440005', 'Should include integration with existing hospital systems', 'suggestion', false);

-- ============================================================================
-- SAMPLE APPROVALS
-- ============================================================================

INSERT INTO approvals (id, opportunity_id, draft_version_id, approver_id, status, comments) VALUES
('aa0e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 'approved', 'Technical approach looks solid, approved for client presentation'),
('aa0e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440004', '880e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440004', 'pending', 'Waiting for final budget approval');

-- ============================================================================
-- SAMPLE BOOTCAMP PARTICIPANTS
-- ============================================================================

INSERT INTO bootcamp_participants (id, user_id, tenant_id, program_type, cohort_id, coach_id, status, completion_percentage, current_day, current_week, streak_days) VALUES
-- Fast Track Participants
('bb0e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'fast_track', 'FT-2024-01', '660e8400-e29b-41d4-a716-446655440003', 'active', 65.0, 13, NULL, 8),
('bb0e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440002', 'fast_track', 'FT-2024-01', '660e8400-e29b-41d4-a716-446655440003', 'active', 45.0, 9, NULL, 5),

-- VIP Participants
('bb0e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440004', 'vip', 'VIP-2024-01', '660e8400-e29b-41d4-a716-446655440003', 'enrolled', 0.0, NULL, 1, 0);

-- ============================================================================
-- SAMPLE BOOTCAMP TASKS
-- ============================================================================

INSERT INTO bootcamp_tasks (id, program_type, day, task_number, title, description, estimated_time, category, required) VALUES
-- Fast Track Tasks
('cc0e8400-e29b-41d4-a716-446655440001', 'fast_track', 1, 1, 'Market Research', 'Conduct comprehensive market analysis for your target industry', 120, 'strategy', true),
('cc0e8400-e29b-41d4-a716-446655440002', 'fast_track', 1, 2, 'Competitor Analysis', 'Identify and analyze top 5 competitors in your space', 90, 'strategy', true),
('cc0e8400-e29b-41d4-a716-446655440003', 'fast_track', 2, 1, 'Value Proposition', 'Define your unique value proposition and positioning', 60, 'strategy', true),
('cc0e8400-e29b-41d4-a716-446655440004', 'fast_track', 2, 2, 'Target Customer Profile', 'Create detailed customer personas and segmentation', 90, 'strategy', true),

-- VIP Tasks
('cc0e8400-e29b-41d4-a716-446655440005', 'vip', 1, 1, 'Strategic Planning Session', '1-on-1 strategic planning with your coach', 60, 'strategy', true),
('cc0e8400-e29b-41d4-a716-446655440006', 'vip', 1, 2, 'Business Model Canvas', 'Complete your business model canvas framework', 120, 'strategy', true);

-- ============================================================================
-- SAMPLE BOOTCAMP PROGRESS
-- ============================================================================

INSERT INTO bootcamp_progress (id, participant_id, program_day, tasks_completed, time_spent, notes) VALUES
('dd0e8400-e29b-41d4-a716-446655440001', 'bb0e8400-e29b-41d4-a716-446655440001', 1, '["cc0e8400-e29b-41d4-a716-446655440001", "cc0e8400-e29b-41d4-a716-446655440002"]', 210, 'Completed market research and competitor analysis'),
('dd0e8400-e29b-41d4-a716-446655440002', 'bb0e8400-e29b-41d4-a716-446655440001', 2, '["cc0e8400-e29b-41d4-a716-446655440003", "cc0e8400-e29b-41d4-a716-446655440004"]', 150, 'Value proposition and customer profiles completed'),
('dd0e8400-e29b-41d4-a716-446655440003', 'bb0e8400-e29b-41d4-a716-446655440002', 1, '["cc0e8400-e29b-41d4-a716-446655440001"]', 120, 'Market research completed, working on competitor analysis');

-- ============================================================================
-- SAMPLE COACHING SESSIONS
-- ============================================================================

INSERT INTO coaching_sessions (id, participant_id, coach_id, session_date, start_time, end_time, platform, session_type, status, notes) VALUES
('ee0e8400-e29b-41d4-a716-446655440001', 'bb0e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440003', '2024-01-15', '10:00:00', '11:00:00', 'zoom', 'weekly_checkin', 'completed', 'Great progress on market research. Ready to move to value proposition.'),
('ee0e8400-e29b-41d4-a716-446655440002', 'bb0e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440003', '2024-01-16', '14:00:00', '15:00:00', 'zoom', 'weekly_checkin', 'scheduled', 'Weekly progress review and strategy discussion');

-- ============================================================================
-- SAMPLE SUGGESTIONS
-- ============================================================================

INSERT INTO suggestions (id, opportunity_id, draft_version_id, user_id, type, title, description, confidence_score, status) VALUES
('ff0e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'content', 'Add Risk Mitigation Section', 'Include detailed risk assessment and mitigation strategies for the cloud migration project', 0.85, 'active'),
('ff0e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'pricing', 'Tiered Pricing Structure', 'Consider offering tiered pricing options to accommodate different client budgets', 0.75, 'active'),
('ff0e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440004', '880e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440004', 'structure', 'Modular Implementation', 'Break down the hospital system implementation into phases for easier adoption', 0.90, 'active');

-- ============================================================================
-- SAMPLE NOTIFICATIONS
-- ============================================================================

INSERT INTO notifications (id, user_id, tenant_id, type, priority, title, message, action_url) VALUES
('gg0e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'task_reminder', 'high', 'Draft Review Due', 'Your draft version 2 is ready for review and approval', '/opportunities/770e8400-e29b-41d4-a716-446655440001/drafts'),
('gg0e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'coaching_session', 'medium', 'Coaching Session Tomorrow', 'Your weekly coaching session is scheduled for tomorrow at 10:00 AM', '/bootcamp/sessions'),
('gg0e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'achievement_earned', 'low', 'Milestone Achieved', 'Congratulations! You have completed 50% of your bootcamp program', '/bootcamp/progress');

-- ============================================================================
-- SAMPLE COMMUNITY POSTS
-- ============================================================================

INSERT INTO community_posts (id, user_id, tenant_id, type, title, content, tags, likes_count, views_count) VALUES
('hh0e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'resource', 'Cloud Migration Best Practices', 'Sharing our experience with enterprise cloud migrations. Key lessons learned and best practices for success.', '["cloud", "migration", "enterprise"]', 12, 45),
('hh0e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'question', 'AI Implementation Strategy', 'Looking for advice on implementing AI solutions in healthcare. What are the key considerations and challenges?', '["ai", "healthcare", "implementation"]', 8, 32),
('hh0e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'celebration', 'First Client Win!', 'Excited to share that we just closed our first major client! The bootcamp strategies really paid off.', '["celebration", "success", "bootcamp"]', 25, 78);

-- ============================================================================
-- SAMPLE ACCESSIBILITY PREFERENCES
-- ============================================================================

INSERT INTO accessibility_preferences (id, user_id, high_contrast_mode, reduced_motion, large_text_size, screen_reader_optimized, voice_commands_enabled) VALUES
('ii0e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', false, false, false, false, false),
('ii0e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', true, true, false, false, false),
('ii0e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440004', false, false, true, true, true);

-- ============================================================================
-- SAMPLE MOBILE DEVICE PREFERENCES
-- ============================================================================

INSERT INTO mobile_device_preferences (id, user_id, device_id, device_type, screen_resolution, touch_support, preferred_breakpoint) VALUES
('jj0e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'iphone_13_pro', 'phone', '1170x2532', true, 'mobile'),
('jj0e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', 'ipad_pro_12', 'tablet', '2048x2732', true, 'tablet'),
('jj0e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440004', 'macbook_pro_16', 'desktop', '3456x2234', false, 'desktop');

-- ============================================================================
-- SAMPLE PERFORMANCE METRICS
-- ============================================================================

INSERT INTO performance_metrics (id, tenant_id, metric_name, metric_value, metric_unit, tags, recorded_at) VALUES
('kk0e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'api_response_time', 125.5, 'ms', '{"endpoint": "/api/opportunities", "method": "GET"}', NOW() - INTERVAL '1 hour'),
('kk0e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'database_query_time', 45.2, 'ms', '{"table": "opportunities", "operation": "SELECT"}', NOW() - INTERVAL '1 hour'),
('kk0e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'cache_hit_rate', 92.5, 'percent', '{"cache_type": "redis", "namespace": "opportunities"}', NOW() - INTERVAL '1 hour'),
('kk0e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'api_response_time', 98.7, 'ms', '{"endpoint": "/api/opportunities", "method": "GET"}', NOW() - INTERVAL '30 minutes');

-- ============================================================================
-- SAMPLE AUDIT LOGS
-- ============================================================================

INSERT INTO audit_logs (id, tenant_id, user_id, action, entity_type, entity_id, old_values, new_values, ip_address, compliance_event) VALUES
('ll0e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'opportunity_created', 'opportunities', '770e8400-e29b-41d4-a716-446655440001', '{}', '{"title": "Enterprise Cloud Migration"}', '192.168.1.100', false),
('ll0e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'draft_version_updated', 'draft_versions', '880e8400-e29b-41d4-a716-446655440001', '{"version_label": "Initial Draft"}', '{"version_label": "Revised Draft"}', '192.168.1.100', false),
('ll0e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440004', 'user_login', 'users', '660e8400-e29b-41d4-a716-446655440004', '{}', '{"last_login": "2024-01-15 09:00:00"}', '10.0.0.50', false);

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE 'Seed data inserted successfully!';
  RAISE NOTICE 'Sample data created for testing and development';
  RAISE NOTICE 'Database is now ready for application testing';
END $$;
