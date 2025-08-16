-- Migration: 002_core_entities.sql
-- Description: Create core entity tables
-- Version: 1.0.0
-- Date: 2024-01-01

-- Tenants (organizations)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) UNIQUE,
  industry VARCHAR(100),
  company_size VARCHAR(50),
  region VARCHAR(100),
  timezone VARCHAR(50) DEFAULT 'UTC',
  locale VARCHAR(10) DEFAULT 'en-US',
  subscription_plan VARCHAR(50) DEFAULT 'basic',
  subscription_status VARCHAR(50) DEFAULT 'active',
  subscription_expires_at TIMESTAMP,
  max_users INTEGER DEFAULT 5,
  max_opportunities INTEGER DEFAULT 100,
  compliance_requirements JSONB DEFAULT '{}',
  branding JSONB DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  email_verified BOOLEAN DEFAULT false,
  password_hash VARCHAR(255),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) CHECK (role IN ('super_admin', 'tenant_admin', 'editor', 'commenter', 'auditor', 'coach')),
  status VARCHAR(50) CHECK (status IN ('active', 'inactive', 'suspended', 'pending_verification')),
  avatar_url VARCHAR(500),
  phone VARCHAR(20),
  last_login TIMESTAMP,
  password_changed_at TIMESTAMP DEFAULT NOW(),
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP,
  two_factor_enabled BOOLEAN DEFAULT false,
  two_factor_secret VARCHAR(32),
  backup_codes JSONB DEFAULT '[]',
  gdpr_consent BOOLEAN DEFAULT false,
  gdpr_consent_date TIMESTAMP,
  data_retention_consent BOOLEAN DEFAULT true,
  marketing_consent BOOLEAN DEFAULT false,
  timezone VARCHAR(50) DEFAULT 'UTC',
  locale VARCHAR(10) DEFAULT 'en-US',
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP,
  
  UNIQUE(tenant_id, email)
);

-- Opportunities
CREATE TABLE opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  industry VARCHAR(100),
  region VARCHAR(100),
  readiness_score INTEGER CHECK (readiness_score >= 0 AND readiness_score <= 100),
  readiness_stage VARCHAR(50) CHECK (readiness_stage IN ('exploring', 'preparing', 'ready', 'negotiating', 'closed_won', 'closed_lost')),
  revenue_potential DECIMAL(12,2),
  probability_percentage INTEGER CHECK (probability_percentage >= 0 AND probability_percentage <= 100),
  expected_close_date DATE,
  actual_close_date DATE,
  lead_source VARCHAR(100),
  assigned_user_id UUID REFERENCES users(id),
  compliance_requirements JSONB DEFAULT '{}',
  data_classification VARCHAR(50) CHECK (data_classification IN ('public', 'internal', 'confidential', 'restricted')),
  tags JSONB DEFAULT '[]',
  custom_fields JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  deleted_at TIMESTAMP
);

-- Licenses
CREATE TABLE licenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE SET NULL,
  license_key VARCHAR(255) UNIQUE NOT NULL,
  license_type license_type NOT NULL,
  status license_status DEFAULT 'active',
  issued_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  max_users INTEGER DEFAULT 1,
  features JSONB DEFAULT '[]',
  restrictions JSONB DEFAULT '{}',
  pricing JSONB DEFAULT '{}',
  terms_and_conditions TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

-- Update schema version
INSERT INTO schema_version (version, description) VALUES ('1.0.1', 'Core entities created');
