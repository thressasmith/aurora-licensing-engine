-- Aurora Bootcamp System Database Schema
-- PostgreSQL 13+ compatible

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

-- Bootcamp participants
CREATE TABLE bootcamp_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  program_type program_type NOT NULL,
  cohort_id VARCHAR(50) NOT NULL,
  coach_id UUID,
  enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completion_date TIMESTAMP WITH TIME ZONE,
  status participant_status DEFAULT 'enrolled',
  completion_percentage DECIMAL(5,2) DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  current_day INTEGER CHECK (current_day >= 1 AND current_day <= 5),
  current_week INTEGER CHECK (current_week >= 1 AND current_week <= 4),
  total_time_spent INTEGER DEFAULT 0 CHECK (total_time_spent >= 0), -- in minutes
  average_time_per_day INTEGER DEFAULT 0 CHECK (average_time_per_day >= 0), -- in minutes
  streak_days INTEGER DEFAULT 0 CHECK (streak_days >= 0),
  last_activity_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_program_progress CHECK (
    (program_type = 'fast_track' AND current_day IS NOT NULL AND current_week IS NULL) OR
    (program_type = 'vip' AND current_week IS NOT NULL AND current_day IS NULL)
  )
);

-- Daily/weekly progress tracking
CREATE TABLE bootcamp_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID NOT NULL REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  program_day INTEGER NOT NULL CHECK (program_day >= 1 AND program_day <= 30),
  tasks_completed JSONB NOT NULL DEFAULT '[]', -- Array of completed task IDs
  time_spent INTEGER DEFAULT 0 CHECK (time_spent >= 0), -- Minutes spent on tasks
  completion_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  coach_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bootcamp tasks definition
CREATE TABLE bootcamp_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_type program_type NOT NULL,
  day INTEGER NOT NULL CHECK (day >= 1 AND day <= 30),
  task_number INTEGER NOT NULL CHECK (task_number >= 1 AND task_number <= 10),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  estimated_time INTEGER NOT NULL CHECK (estimated_time > 0), -- in minutes
  category VARCHAR(50) NOT NULL,
  required BOOLEAN DEFAULT true,
  help_video_url VARCHAR(500),
  help_transcript TEXT,
  resources JSONB DEFAULT '[]', -- Array of resource URLs
  dependencies JSONB DEFAULT '[]', -- Array of task IDs that must be completed first
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(program_type, day, task_number)
);

-- Coaching sessions
CREATE TABLE coaching_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID NOT NULL REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  coach_id UUID NOT NULL,
  session_date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER NOT NULL CHECK (duration > 0), -- in minutes
  session_type session_type NOT NULL,
  status session_status DEFAULT 'scheduled',
  platform platform_type NOT NULL,
  meeting_url VARCHAR(500),
  recording_url VARCHAR(500),
  location VARCHAR(255),
  attendees JSONB NOT NULL DEFAULT '[]', -- Array of participant/coach IDs
  max_attendees INTEGER,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_pattern VARCHAR(100),
  recurrence_end_date DATE,
  agenda JSONB NOT NULL DEFAULT '[]', -- Array of agenda items
  notes TEXT,
  action_items JSONB NOT NULL DEFAULT '[]', -- Array of action items
  participant_rating INTEGER CHECK (participant_rating >= 1 AND participant_rating <= 5),
  participant_feedback TEXT,
  coach_rating INTEGER CHECK (coach_rating >= 1 AND coach_rating <= 5),
  coach_feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Coach notes
CREATE TABLE coach_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID NOT NULL REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  session_id UUID REFERENCES coaching_sessions(id) ON DELETE SET NULL,
  type note_type NOT NULL,
  content TEXT NOT NULL,
  category note_category NOT NULL,
  priority note_priority DEFAULT 'medium',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID NOT NULL
);

-- Achievement definitions (templates)
CREATE TABLE achievement_definitions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  achievement_type VARCHAR(100) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(10) NOT NULL,
  category achievement_category NOT NULL,
  rarity achievement_rarity NOT NULL,
  points INTEGER NOT NULL CHECK (points >= 0),
  criteria JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Participant achievements
CREATE TABLE bootcamp_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID NOT NULL REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  achievement_type VARCHAR(100) NOT NULL REFERENCES achievement_definitions(achievement_type),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(10) NOT NULL,
  category achievement_category NOT NULL,
  rarity achievement_rarity NOT NULL,
  points INTEGER NOT NULL CHECK (points >= 0),
  earned BOOLEAN DEFAULT false,
  earned_at TIMESTAMP WITH TIME ZONE,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0),
  max_progress INTEGER CHECK (max_progress > 0),
  badge_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Community posts
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_avatar VARCHAR(500),
  content TEXT NOT NULL,
  type post_type NOT NULL,
  tags JSONB DEFAULT '[]', -- Array of tags
  likes INTEGER DEFAULT 0 CHECK (likes >= 0),
  comments INTEGER DEFAULT 0 CHECK (comments >= 0),
  shares INTEGER DEFAULT 0 CHECK (shares >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_anonymous BOOLEAN DEFAULT false,
  is_liked BOOLEAN DEFAULT false,
  is_edited BOOLEAN DEFAULT false,
  edit_history JSONB DEFAULT '[]', -- Array of edit timestamps
  status post_status DEFAULT 'active'
);

-- Community comments
CREATE TABLE community_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_avatar VARCHAR(500),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  likes INTEGER DEFAULT 0 CHECK (likes >= 0),
  is_liked BOOLEAN DEFAULT false,
  is_edited BOOLEAN DEFAULT false,
  parent_comment_id UUID REFERENCES community_comments(id) ON DELETE CASCADE,
  status comment_status DEFAULT 'active'
);

-- Calendar events
CREATE TABLE calendar_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER NOT NULL CHECK (duration > 0), -- in minutes
  type event_type NOT NULL,
  platform platform_type NOT NULL,
  meeting_url VARCHAR(500),
  location VARCHAR(255),
  attendees JSONB NOT NULL DEFAULT '[]', -- Array of participant/coach IDs
  max_attendees INTEGER,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_pattern VARCHAR(100),
  recurrence_end_date DATE,
  status session_status DEFAULT 'scheduled',
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bootcamp cohorts
CREATE TABLE bootcamp_cohorts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  program_type program_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  max_participants INTEGER NOT NULL CHECK (max_participants > 0),
  current_participants INTEGER DEFAULT 0 CHECK (current_participants >= 0),
  status cohort_status DEFAULT 'forming',
  coaches JSONB DEFAULT '[]', -- Array of coach IDs
  schedule JSONB NOT NULL,
  settings JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_cohort_dates CHECK (end_date > start_date),
  CONSTRAINT valid_participant_count CHECK (current_participants <= max_participants)
);

-- Coach profiles
CREATE TABLE coaches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  avatar VARCHAR(500),
  bio TEXT,
  specialties JSONB DEFAULT '[]', -- Array of specialties
  experience JSONB NOT NULL,
  rating DECIMAL(3,2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  total_sessions INTEGER DEFAULT 0 CHECK (total_sessions >= 0),
  active_participants INTEGER DEFAULT 0 CHECK (active_participants >= 0),
  max_participants INTEGER NOT NULL CHECK (max_participants > 0),
  availability JSONB NOT NULL,
  status coach_status DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Participant analytics
CREATE TABLE participant_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID NOT NULL REFERENCES bootcamp_participants(id) ON DELETE CASCADE,
  overall_completion DECIMAL(5,2) NOT NULL CHECK (overall_completion >= 0 AND overall_completion <= 100),
  daily_progress JSONB NOT NULL DEFAULT '[]',
  weekly_progress JSONB NOT NULL DEFAULT '[]',
  engagement_metrics JSONB NOT NULL,
  learning_path JSONB NOT NULL,
  performance_metrics JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Coach analytics
CREATE TABLE coach_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  coach_id UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  participant_overview JSONB NOT NULL,
  session_metrics JSONB NOT NULL,
  participant_progress JSONB NOT NULL DEFAULT '[]',
  intervention_alerts JSONB NOT NULL DEFAULT '[]',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bootcamp settings
CREATE TABLE bootcamp_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  bootcamp_enabled BOOLEAN DEFAULT true,
  programs JSONB NOT NULL,
  features JSONB NOT NULL,
  notifications JSONB NOT NULL,
  integrations JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Learning paths
CREATE TABLE learning_paths (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_type program_type NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  phases JSONB NOT NULL,
  prerequisites JSONB DEFAULT '[]',
  estimated_duration INTEGER NOT NULL CHECK (estimated_duration > 0), -- in days
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  priority notification_priority DEFAULT 'medium',
  is_read BOOLEAN DEFAULT false,
  is_actionable BOOLEAN DEFAULT false,
  action_url VARCHAR(500),
  action_text VARCHAR(100),
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resource library
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  type resource_type NOT NULL,
  category resource_category NOT NULL,
  url VARCHAR(500) NOT NULL,
  file_size BIGINT,
  duration INTEGER, -- for video/audio in seconds
  tags JSONB DEFAULT '[]',
  program_type VARCHAR(20) NOT NULL CHECK (program_type IN ('fast_track', 'vip', 'both')),
  access_level resource_access NOT NULL,
  is_active BOOLEAN DEFAULT true,
  download_count INTEGER DEFAULT 0 CHECK (download_count >= 0),
  rating DECIMAL(3,2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_participants_user_id ON bootcamp_participants(user_id);
CREATE INDEX idx_participants_tenant_id ON bootcamp_participants(tenant_id);
CREATE INDEX idx_participants_program_type ON bootcamp_participants(program_type);
CREATE INDEX idx_participants_cohort_id ON bootcamp_participants(cohort_id);
CREATE INDEX idx_participants_status ON bootcamp_participants(status);

CREATE INDEX idx_progress_participant_id ON bootcamp_progress(participant_id);
CREATE INDEX idx_progress_program_day ON bootcamp_progress(program_day);

CREATE INDEX idx_tasks_program_type ON bootcamp_tasks(program_type);
CREATE INDEX idx_tasks_day ON bootcamp_tasks(day);

CREATE INDEX idx_sessions_participant_id ON coaching_sessions(participant_id);
CREATE INDEX idx_sessions_coach_id ON coaching_sessions(coach_id);
CREATE INDEX idx_sessions_date ON coaching_sessions(session_date);
CREATE INDEX idx_sessions_status ON coaching_sessions(status);

CREATE INDEX idx_notes_participant_id ON coach_notes(participant_id);
CREATE INDEX idx_notes_session_id ON coach_notes(session_id);
CREATE INDEX idx_notes_type ON coach_notes(type);

CREATE INDEX idx_achievements_participant_id ON bootcamp_achievements(participant_id);
CREATE INDEX idx_achievements_type ON bootcamp_achievements(achievement_type);
CREATE INDEX idx_achievements_earned ON bootcamp_achievements(earned);

CREATE INDEX idx_posts_author_id ON community_posts(author_id);
CREATE INDEX idx_posts_type ON community_posts(type);
CREATE INDEX idx_posts_status ON community_posts(status);
CREATE INDEX idx_posts_created_at ON community_posts(created_at);

CREATE INDEX idx_comments_post_id ON community_comments(post_id);
CREATE INDEX idx_comments_author_id ON community_comments(author_id);

CREATE INDEX idx_events_date ON calendar_events(date);
CREATE INDEX idx_events_type ON calendar_events(type);
CREATE INDEX idx_events_status ON calendar_events(status);

CREATE INDEX idx_cohorts_program_type ON bootcamp_cohorts(program_type);
CREATE INDEX idx_cohorts_status ON bootcamp_cohorts(status);

CREATE INDEX idx_coaches_user_id ON coaches(user_id);
CREATE INDEX idx_coaches_status ON coaches(status);

CREATE INDEX idx_analytics_participant_id ON participant_analytics(participant_id);
CREATE INDEX idx_analytics_coach_id ON coach_analytics(coach_id);

CREATE INDEX idx_settings_tenant_id ON bootcamp_settings(tenant_id);

CREATE INDEX idx_paths_program_type ON learning_paths(program_type);
CREATE INDEX idx_paths_active ON learning_paths(is_active);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

CREATE INDEX idx_resources_type ON resources(type);
CREATE INDEX idx_resources_category ON resources(category);
CREATE INDEX idx_resources_program_type ON resources(program_type);
CREATE INDEX idx_resources_access_level ON resources(access_level);
CREATE INDEX idx_resources_active ON resources(is_active);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at columns
CREATE TRIGGER update_bootcamp_participants_updated_at BEFORE UPDATE ON bootcamp_participants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_progress_updated_at BEFORE UPDATE ON bootcamp_progress FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_tasks_updated_at BEFORE UPDATE ON bootcamp_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coaching_sessions_updated_at BEFORE UPDATE ON coaching_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coach_notes_updated_at BEFORE UPDATE ON coach_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_achievements_updated_at BEFORE UPDATE ON bootcamp_achievements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_community_posts_updated_at BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_community_comments_updated_at BEFORE UPDATE ON community_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_cohorts_updated_at BEFORE UPDATE ON bootcamp_cohorts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coaches_updated_at BEFORE UPDATE ON coaches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_participant_analytics_updated_at BEFORE UPDATE ON participant_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coach_analytics_updated_at BEFORE UPDATE ON coach_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bootcamp_settings_updated_at BEFORE UPDATE ON bootcamp_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resources_updated_at BEFORE UPDATE ON resources FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert initial achievement definitions
INSERT INTO achievement_definitions (achievement_type, title, description, icon, category, rarity, points, criteria) VALUES
('first_task', 'First Steps', 'Complete your first bootcamp task', '🎯', 'daily', 'common', 10, '{"type": "task_completion", "value": 1, "timeframe": "all_time"}'),
('streak_3', 'Getting Started', 'Complete tasks for 3 consecutive days', '🔥', 'streak', 'rare', 25, '{"type": "streak_days", "value": 3, "timeframe": "all_time"}'),
('streak_7', 'Week Warrior', 'Complete tasks for 7 consecutive days', '🛡️', 'streak', 'epic', 100, '{"type": "streak_days", "value": 7, "timeframe": "all_time"}'),
('streak_30', 'Month Master', 'Complete tasks for 30 consecutive days', '👑', 'streak', 'legendary', 500, '{"type": "streak_days", "value": 30, "timeframe": "all_time"}'),
('quick_learner', 'Speed Demon', 'Complete a day''s tasks in under 20 minutes', '⚡', 'daily', 'epic', 50, '{"type": "time_spent", "value": 20, "timeframe": "daily", "conditions": {"max_time": 20}}'),
('perfect_day', 'Perfect Day', 'Complete all tasks for a single day', '⭐', 'daily', 'rare', 75, '{"type": "task_completion", "value": 3, "timeframe": "daily", "conditions": {"all_tasks": true}}'),
('perfect_week', 'Perfect Week', 'Complete every task for 7 consecutive days', '🏆', 'milestone', 'legendary', 200, '{"type": "task_completion", "value": 21, "timeframe": "weekly", "conditions": {"all_tasks": true, "consecutive": true}}'),
('community_helper', 'Community Helper', 'Help 5 other participants in the community', '🤝', 'social', 'epic', 100, '{"type": "social_interaction", "value": 5, "timeframe": "all_time", "conditions": {"interaction_type": "help"}}'),
('early_bird', 'Early Bird', 'Complete your first task before 9 AM', '🌅', 'daily', 'common', 15, '{"type": "custom", "value": 1, "timeframe": "daily", "conditions": {"completion_time": "before_9am"}}'),
('night_owl', 'Night Owl', 'Complete a task after 10 PM', '🦉', 'daily', 'common', 15, '{"type": "custom", "value": 1, "timeframe": "daily", "conditions": {"completion_time": "after_10pm"}}'),
('first_post', 'First Post', 'Make your first community post', '📝', 'social', 'common', 20, '{"type": "social_interaction", "value": 1, "timeframe": "all_time", "conditions": {"interaction_type": "post"}}'),
('helpful_comment', 'Helpful Comment', 'Receive 5 likes on a comment', '💬', 'social', 'rare', 30, '{"type": "social_interaction", "value": 5, "timeframe": "all_time", "conditions": {"interaction_type": "comment_likes"}}'),
('resource_sharer', 'Resource Sharer', 'Share 3 helpful resources with the community', '📚', 'social', 'rare', 50, '{"type": "social_interaction", "value": 3, "timeframe": "all_time", "conditions": {"interaction_type": "resource_share"}}'),
('coaching_attendance', 'Dedicated Learner', 'Attend 5 coaching sessions', '👨‍🏫', 'milestone', 'epic', 150, '{"type": "coaching_session", "value": 5, "timeframe": "all_time"}'),
('fast_track_complete', 'Fast Track Graduate', 'Complete the 5-day Fast Track program', '🚀', 'milestone', 'legendary', 1000, '{"type": "program_completion", "value": 1, "timeframe": "all_time", "conditions": {"program": "fast_track"}}'),
('vip_complete', 'VIP Graduate', 'Complete the 30-day VIP program', '👑', 'milestone', 'legendary', 2000, '{"type": "program_completion", "value": 1, "timeframe": "all_time", "conditions": {"program": "vip"}}');

-- Insert initial Fast Track tasks
INSERT INTO bootcamp_tasks (program_type, day, task_number, title, description, estimated_time, category, required, help_video_url, help_transcript, resources) VALUES
-- Day 1: Define Licensing Offer
('fast_track', 1, 1, 'Industry Selection', 'Choose your target industry and research licensing opportunities', 15, 'planning', true, 'https://example.com/videos/industry-selection.mp4', 'Learn how to identify the most promising industries for licensing...', '["https://example.com/industry-guide.pdf", "https://example.com/market-research-tools"]'),
('fast_track', 1, 2, 'Target Audience Definition', 'Define your ideal customer persona and market segment', 20, 'planning', true, 'https://example.com/videos/target-audience.mp4', 'Understand how to create detailed customer personas...', '["https://example.com/persona-template.pdf", "https://example.com/market-segmentation-guide"]'),
('fast_track', 1, 3, 'Value Proposition Canvas', 'Create your unique value proposition and competitive advantage', 25, 'planning', true, 'https://example.com/videos/value-proposition.mp4', 'Learn the framework for building compelling value propositions...', '["https://example.com/value-proposition-template.pdf", "https://example.com/competitive-analysis-guide"]'),

-- Day 2: License & Leverage Calculator™
('fast_track', 2, 1, 'Pricing Model Setup', 'Set up your base pricing structure and tiers', 20, 'execution', true, 'https://example.com/videos/pricing-model.mp4', 'Master the fundamentals of pricing strategy...', '["https://example.com/pricing-calculator.xlsx", "https://example.com/pricing-strategies-guide"]'),
('fast_track', 2, 2, 'ROI Analysis', 'Calculate customer ROI and break-even analysis', 25, 'execution', true, 'https://example.com/videos/roi-analysis.mp4', 'Learn how to demonstrate clear value to customers...', '["https://example.com/roi-calculator.xlsx", "https://example.com/roi-framework.pdf"]'),
('fast_track', 2, 3, 'Export Pricing Models', 'Download and prepare pricing presentations', 15, 'review', true, 'https://example.com/videos/export-models.mp4', 'Prepare professional pricing presentations...', '["https://example.com/presentation-templates.pptx", "https://example.com/export-guide.pdf"]'),

-- Day 3: One-Pager Generation
('fast_track', 3, 1, 'Content Creation', 'Generate your one-pager content using AI assistance', 30, 'execution', true, 'https://example.com/videos/content-creation.mp4', 'Use AI tools to create compelling content...', '["https://example.com/ai-content-tools", "https://example.com/content-templates"]'),
('fast_track', 3, 2, 'Visual Design', 'Customize layout and branding for your one-pager', 25, 'execution', true, 'https://example.com/videos/visual-design.mp4', 'Learn design principles for professional materials...', '["https://example.com/design-templates", "https://example.com/branding-guide.pdf"]'),
('fast_track', 3, 3, 'Final Review', 'Review and approve your final one-pager', 15, 'review', true, 'https://example.com/videos/final-review.mp4', 'Quality check your materials before launch...', '["https://example.com/review-checklist.pdf", "https://example.com/feedback-template"]'),

-- Day 4: 7-Slide Deck Creation
('fast_track', 4, 1, 'Slide Structure', 'Create slide outline and flow for your presentation', 20, 'planning', true, 'https://example.com/videos/slide-structure.mp4', 'Learn the art of storytelling through slides...', '["https://example.com/slide-outline-template.pptx", "https://example.com/presentation-flow-guide"]'),
('fast_track', 4, 2, 'Content Development', 'Develop slide content and visuals', 35, 'execution', true, 'https://example.com/videos/content-development.mp4', 'Create compelling slide content...', '["https://example.com/slide-content-templates", "https://example.com/visual-assets"]'),
('fast_track', 4, 3, 'Presentation Mode', 'Practice with speaker notes and timing', 20, 'practice', true, 'https://example.com/videos/presentation-mode.mp4', 'Master your presentation delivery...', '["https://example.com/speaker-notes-template", "https://example.com/presentation-tips.pdf"]'),

-- Day 5: Live Pitch Practice & Email Templates
('fast_track', 5, 1, 'Pitch Practice', 'Record and review your pitch presentation', 30, 'practice', true, 'https://example.com/videos/pitch-practice.mp4', 'Perfect your pitch through practice...', '["https://example.com/pitch-recording-tools", "https://example.com/pitch-feedback-template"]'),
('fast_track', 5, 2, 'Email Templates', 'Create prospect outreach email templates', 25, 'execution', true, 'https://example.com/videos/email-templates.mp4', 'Learn email marketing best practices...', '["https://example.com/email-templates.docx", "https://example.com/email-marketing-guide"]'),
('fast_track', 5, 3, 'Implementation Plan', 'Plan your post-bootcamp execution strategy', 20, 'planning', true, 'https://example.com/videos/implementation-plan.mp4', 'Create your roadmap for success...', '["https://example.com/implementation-template.xlsx", "https://example.com/execution-guide.pdf"]');

-- Insert initial VIP tasks
INSERT INTO bootcamp_tasks (program_type, day, task_number, title, description, estimated_time, category, required, help_video_url, help_transcript, resources) VALUES
-- Week 1: Foundation Building
('vip', 1, 1, 'Licensing Strategy Deep Dive', 'Develop comprehensive licensing strategy framework', 45, 'planning', true, 'https://example.com/videos/strategy-deep-dive.mp4', 'Master advanced strategy development...', '["https://example.com/strategy-framework.pdf", "https://example.com/strategy-templates"]'),
('vip', 1, 2, 'Market Research & Analysis', 'Conduct thorough market research and competitive analysis', 60, 'execution', true, 'https://example.com/videos/market-research.mp4', 'Learn professional research methodologies...', '["https://example.com/research-tools", "https://example.com/competitive-analysis-template"]'),
('vip', 1, 3, 'Advanced Pricing Models', 'Create sophisticated pricing models with multiple scenarios', 90, 'execution', true, 'https://example.com/videos/advanced-pricing.mp4', 'Master complex pricing strategies...', '["https://example.com/advanced-pricing-calculator.xlsx", "https://example.com/pricing-scenarios-guide"]'),

-- Week 2: Content Development
('vip', 8, 1, 'Professional Asset Creation', 'Develop comprehensive marketing and sales assets', 120, 'execution', true, 'https://example.com/videos/asset-creation.mp4', 'Create professional-grade materials...', '["https://example.com/asset-templates", "https://example.com/design-resources"]'),
('vip', 8, 2, 'Brand Development', 'Establish your brand identity and visual guidelines', 90, 'planning', true, 'https://example.com/videos/brand-development.mp4', 'Build a strong brand foundation...', '["https://example.com/brand-guidelines-template", "https://example.com/branding-resources"]'),
('vip', 8, 3, 'Case Study Development', 'Create compelling case studies and success stories', 75, 'execution', true, 'https://example.com/videos/case-study-development.mp4', 'Learn to tell compelling success stories...', '["https://example.com/case-study-template", "https://example.com/storytelling-guide"]'),

-- Week 3: Go-to-Market Strategy
('vip', 15, 1, 'Sales Process Optimization', 'Design and optimize your sales process', 90, 'planning', true, 'https://example.com/videos/sales-process.mp4', 'Create an efficient sales machine...', '["https://example.com/sales-process-template", "https://example.com/sales-optimization-guide"]'),
('vip', 15, 2, 'Partnership Development', 'Plan strategic partnerships and alliances', 60, 'planning', true, 'https://example.com/videos/partnership-development.mp4', 'Build powerful business relationships...', '["https://example.com/partnership-framework", "https://example.com/alliance-strategies"]'),
('vip', 15, 3, 'Marketing Automation', 'Set up marketing automation and lead nurturing', 120, 'execution', true, 'https://example.com/videos/marketing-automation.mp4', 'Automate your marketing processes...', '["https://example.com/automation-tools", "https://example.com/lead-nurturing-guide"]'),

-- Week 4: Launch & Optimization
('vip', 22, 1, 'Market Entry Execution', 'Execute your go-to-market strategy', 180, 'execution', true, 'https://example.com/videos/market-entry.mp4', 'Launch your licensing business...', '["https://example.com/launch-checklist", "https://example.com/execution-timeline"]'),
('vip', 22, 2, 'Performance Analytics', 'Monitor and analyze your performance metrics', 90, 'review', true, 'https://example.com/videos/performance-analytics.mp4', 'Track your success and optimize...', '["https://example.com/analytics-dashboard", "https://example.com/metrics-guide"]'),
('vip', 22, 3, 'Scaling Strategy', 'Develop your scaling and growth plan', 120, 'planning', true, 'https://example.com/videos/scaling-strategy.mp4', 'Plan for sustainable growth...', '["https://example.com/scaling-framework", "https://example.com/growth-strategies"]');

-- Create views for common queries
CREATE VIEW participant_progress_summary AS
SELECT 
  bp.id,
  bp.user_id,
  bp.program_type,
  bp.cohort_id,
  bp.status,
  bp.completion_percentage,
  bp.current_day,
  bp.current_week,
  bp.total_time_spent,
  bp.average_time_per_day,
  bp.streak_days,
  bp.last_activity_date,
  COUNT(bpr.id) as progress_entries,
  COUNT(ba.id) as achievements_earned,
  COUNT(cs.id) as coaching_sessions,
  COUNT(cp.id) as community_posts
FROM bootcamp_participants bp
LEFT JOIN bootcamp_progress bpr ON bp.id = bpr.participant_id
LEFT JOIN bootcamp_achievements ba ON bp.id = ba.participant_id AND ba.earned = true
LEFT JOIN coaching_sessions cs ON bp.id = cs.participant_id
LEFT JOIN community_posts cp ON bp.id = cp.author_id
GROUP BY bp.id;

CREATE VIEW coach_dashboard AS
SELECT 
  c.id as coach_id,
  c.name as coach_name,
  c.rating,
  c.total_sessions,
  c.active_participants,
  COUNT(bp.id) as total_participants,
  AVG(bp.completion_percentage) as avg_completion_rate,
  COUNT(CASE WHEN bp.status = 'completed' THEN 1 END) as completed_participants,
  COUNT(CASE WHEN bp.status = 'active' THEN 1 END) as active_participants_count
FROM coaches c
LEFT JOIN bootcamp_participants bp ON c.id = bp.coach_id
GROUP BY c.id, c.name, c.rating, c.total_sessions, c.active_participants;

CREATE VIEW cohort_analytics AS
SELECT 
  bc.id as cohort_id,
  bc.name as cohort_name,
  bc.program_type,
  bc.status,
  bc.max_participants,
  bc.current_participants,
  COUNT(bp.id) as enrolled_participants,
  AVG(bp.completion_percentage) as avg_completion_rate,
  COUNT(CASE WHEN bp.status = 'completed' THEN 1 END) as completed_participants,
  COUNT(CASE WHEN bp.status = 'active' THEN 1 END) as active_participants,
  COUNT(CASE WHEN bp.status = 'dropped' THEN 1 END) as dropped_participants
FROM bootcamp_cohorts bc
LEFT JOIN bootcamp_participants bp ON bc.id = bp.cohort_id
GROUP BY bc.id, bc.name, bc.program_type, bc.status, bc.max_participants, bc.current_participants;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;

-- Add comments for documentation
COMMENT ON TABLE bootcamp_participants IS 'Core participant information and progress tracking';
COMMENT ON TABLE bootcamp_progress IS 'Daily/weekly progress tracking for participants';
COMMENT ON TABLE bootcamp_tasks IS 'Task definitions for both Fast Track and VIP programs';
COMMENT ON TABLE coaching_sessions IS 'Scheduled and completed coaching sessions';
COMMENT ON TABLE coach_notes IS 'Private and public notes from coaches';
COMMENT ON TABLE achievement_definitions IS 'Template definitions for all achievements';
COMMENT ON TABLE bootcamp_achievements IS 'Individual participant achievements';
COMMENT ON TABLE community_posts IS 'Community feed posts and interactions';
COMMENT ON TABLE community_comments IS 'Comments on community posts';
COMMENT ON TABLE calendar_events IS 'Scheduled events and sessions';
COMMENT ON TABLE bootcamp_cohorts IS 'Cohort management and settings';
COMMENT ON TABLE coaches IS 'Coach profiles and availability';
COMMENT ON TABLE participant_analytics IS 'Aggregated participant performance data';
COMMENT ON TABLE coach_analytics IS 'Aggregated coach performance data';
COMMENT ON TABLE bootcamp_settings IS 'System-wide configuration and settings';
COMMENT ON TABLE learning_paths IS 'Structured learning paths and milestones';
COMMENT ON TABLE notifications IS 'User notifications and alerts';
COMMENT ON TABLE resources IS 'Resource library and learning materials';
