-- Migration: 007_accessibility_mobile.sql
-- Description: Create accessibility and mobile tables
-- Version: 1.0.0
-- Date: 2024-01-01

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

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.6', 'Accessibility and mobile tables created');
