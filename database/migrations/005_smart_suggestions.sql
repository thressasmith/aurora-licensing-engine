-- Migration: 005_smart_suggestions.sql
-- Description: Create smart suggestions tables
-- Version: 1.0.0
-- Date: 2024-01-01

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

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.4', 'Smart suggestions tables created');
