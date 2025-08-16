-- Migration: 003_content_management.sql
-- Description: Create content management tables
-- Version: 1.0.0
-- Date: 2024-01-01

-- Draft versions
CREATE TABLE draft_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  version_label VARCHAR(100),
  content_hash VARCHAR(64),
  changes_summary TEXT,
  change_type VARCHAR(50) CHECK (change_type IN ('content', 'design', 'pricing', 'compliance')),
  file_paths JSONB DEFAULT '[]',
  watermark_applied BOOLEAN DEFAULT false,
  compliance_checked BOOLEAN DEFAULT false,
  compliance_issues JSONB DEFAULT '[]',
  approval_required BOOLEAN DEFAULT false,
  is_final BOOLEAN DEFAULT false,
  retention_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  approved_at TIMESTAMP,
  approved_by UUID REFERENCES users(id),
  
  UNIQUE(opportunity_id, version_number)
);

-- Comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  draft_version_id UUID REFERENCES draft_versions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'general',
  status comment_status DEFAULT 'active',
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP,
  resolved_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Approvals
CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  draft_version_id UUID REFERENCES draft_versions(id) ON DELETE CASCADE,
  approver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status approval_status DEFAULT 'pending',
  comments TEXT,
  required_changes JSONB DEFAULT '[]',
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.2', 'Content management tables created');
