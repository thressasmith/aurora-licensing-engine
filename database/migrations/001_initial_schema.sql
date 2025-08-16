-- Migration: 001_initial_schema.sql
-- Description: Initial Aurora database schema setup
-- Version: 1.0.0
-- Date: 2024-01-01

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

-- Create schema version table
CREATE TABLE schema_version (
  id SERIAL PRIMARY KEY,
  version VARCHAR(20) NOT NULL,
  applied_at TIMESTAMP DEFAULT NOW(),
  description TEXT
);

-- Insert initial version
INSERT INTO schema_version (version, description) VALUES ('1.0.0', 'Initial schema setup with ENUMs');
