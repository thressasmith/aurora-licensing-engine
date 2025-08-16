-- Aurora Accessibility & Mobile Responsiveness Database Schema
-- Comprehensive support for WCAG 2.1 AA compliance and mobile-first design

-- User accessibility preferences
CREATE TABLE accessibility_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  high_contrast_mode BOOLEAN DEFAULT false,
  reduced_motion BOOLEAN DEFAULT false,
  large_text_size BOOLEAN DEFAULT false,
  screen_reader_optimized BOOLEAN DEFAULT false,
  keyboard_navigation_only BOOLEAN DEFAULT false,
  voice_commands_enabled BOOLEAN DEFAULT false,
  audio_feedback_enabled BOOLEAN DEFAULT false,
  custom_color_scheme JSONB, -- User-defined color overrides
  font_size_multiplier DECIMAL(3,2) DEFAULT 1.00 CHECK (font_size_multiplier >= 0.5 AND font_size_multiplier <= 3.0),
  animation_speed_multiplier DECIMAL(3,2) DEFAULT 1.00 CHECK (animation_speed_multiplier >= 0.1 AND animation_speed_multiplier <= 5.0),
  touch_target_size VARCHAR(20) DEFAULT 'standard' CHECK (touch_target_size IN ('small', 'standard', 'large', 'extra-large')),
  haptic_feedback_enabled BOOLEAN DEFAULT true,
  orientation_lock VARCHAR(20) DEFAULT 'auto' CHECK (orientation_lock IN ('auto', 'portrait', 'landscape')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Accessibility usage analytics
CREATE TABLE accessibility_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  feature_used VARCHAR(100) NOT NULL, -- screen_reader, voice_command, touch_gesture, etc.
  usage_context VARCHAR(100) NOT NULL, -- proposal_creation, dashboard_view, analytics, etc.
  session_duration INTEGER, -- Duration in seconds
  success_rate DECIMAL(3,2) CHECK (success_rate >= 0.00 AND success_rate <= 1.00), -- Task completion rate
  device_type VARCHAR(50), -- mobile, tablet, desktop
  os_platform VARCHAR(50), -- ios, android, windows, macos, linux
  browser_info JSONB, -- Browser capabilities and version
  accessibility_features JSONB, -- Features used during session
  created_at TIMESTAMP DEFAULT NOW()
);

-- Mobile device preferences and capabilities
CREATE TABLE mobile_device_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_id VARCHAR(255) UNIQUE, -- Unique device identifier
  device_type VARCHAR(50) NOT NULL, -- phone, tablet, desktop
  screen_resolution VARCHAR(50), -- e.g., "1920x1080"
  screen_density DECIMAL(4,2), -- Device pixel ratio
  touch_support BOOLEAN DEFAULT false,
  haptic_support BOOLEAN DEFAULT false,
  gyroscope_support BOOLEAN DEFAULT false,
  accelerometer_support BOOLEAN DEFAULT false,
  preferred_breakpoint VARCHAR(20) DEFAULT 'mobile', -- mobile, tablet, desktop, large
  last_used_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Voice command patterns and learning
CREATE TABLE voice_command_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  command_pattern VARCHAR(255) NOT NULL, -- e.g., "apply first suggestion"
  success_count INTEGER DEFAULT 0,
  failure_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Gesture preferences and customizations
CREATE TABLE gesture_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gesture_type VARCHAR(50) NOT NULL, -- swipe_left, swipe_right, pinch, long_press, etc.
  gesture_action VARCHAR(100) NOT NULL, -- What the gesture should trigger
  enabled BOOLEAN DEFAULT true,
  sensitivity DECIMAL(3,2) DEFAULT 1.00 CHECK (sensitivity >= 0.1 AND sensitivity <= 2.0),
  haptic_feedback BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Accessibility feature usage tracking
CREATE TABLE accessibility_feature_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  feature_name VARCHAR(100) NOT NULL,
  feature_category VARCHAR(50) NOT NULL, -- navigation, content, interaction, feedback
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_accessibility_preferences_user_id ON accessibility_preferences(user_id);
CREATE INDEX idx_accessibility_usage_user_id ON accessibility_usage(user_id);
CREATE INDEX idx_accessibility_usage_feature ON accessibility_usage(feature_used);
CREATE INDEX idx_mobile_device_preferences_user_id ON mobile_device_preferences(user_id);
CREATE INDEX idx_voice_command_patterns_user_id ON voice_command_patterns(user_id);
CREATE INDEX idx_gesture_preferences_user_id ON gesture_preferences(user_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_accessibility_preferences_updated_at 
    BEFORE UPDATE ON accessibility_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gesture_preferences_updated_at 
    BEFORE UPDATE ON gesture_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default accessibility preferences for new users
CREATE OR REPLACE FUNCTION create_default_accessibility_preferences()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO accessibility_preferences (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for new users (assuming users table exists)
-- CREATE TRIGGER create_user_accessibility_preferences 
--     AFTER INSERT ON users 
--     FOR EACH ROW EXECUTE FUNCTION create_default_accessibility_preferences();

-- Views for analytics
CREATE VIEW accessibility_usage_summary AS
SELECT 
    user_id,
    feature_used,
    COUNT(*) as usage_count,
    AVG(success_rate) as avg_success_rate,
    AVG(session_duration) as avg_session_duration,
    MAX(created_at) as last_used
FROM accessibility_usage
GROUP BY user_id, feature_used;

CREATE VIEW mobile_device_summary AS
SELECT 
    device_type,
    COUNT(*) as device_count,
    AVG(screen_density) as avg_screen_density,
    COUNT(*) FILTER (WHERE touch_support = true) as touch_devices,
    COUNT(*) FILTER (WHERE haptic_support = true) as haptic_devices
FROM mobile_device_preferences
GROUP BY device_type;

-- Sample data for testing
INSERT INTO accessibility_preferences (user_id, high_contrast_mode, reduced_motion, voice_commands_enabled) 
VALUES 
    ('550e8400-e29b-41d4-a716-446655440000', true, false, true),
    ('550e8400-e29b-41d4-a716-446655440001', false, true, false);

INSERT INTO mobile_device_preferences (user_id, device_type, screen_resolution, touch_support, haptic_support)
VALUES 
    ('550e8400-e29b-41d4-a716-446655440000', 'phone', '390x844', true, true),
    ('550e8400-e29b-41d4-a716-446655440001', 'tablet', '1024x1366', true, true);

INSERT INTO voice_command_patterns (user_id, command_pattern, success_count, failure_count)
VALUES 
    ('550e8400-e29b-41d4-a716-446655440000', 'apply first suggestion', 15, 2),
    ('550e8400-e29b-41d4-a716-446655440000', 'show analytics', 8, 1);
