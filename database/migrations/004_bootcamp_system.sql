-- Migration: 004_bootcamp_system.sql
-- Description: Create bootcamp system tables
-- Version: 1.0.0
-- Date: 2024-01-01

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

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.3', 'Bootcamp system tables created');
