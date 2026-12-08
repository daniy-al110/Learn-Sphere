-- Consolidated Supabase migration for LearnSphere workspaces, security tokens,
-- student invitations, IP rate limiting, and subscription plan upgrades.
-- Run this once in your Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.workspaces (
  workspace_key TEXT PRIMARY KEY,
  admin_id INTEGER,
  admin_email TEXT NOT NULL DEFAULT '',
  academy_name TEXT NOT NULL DEFAULT 'My Academy',
  course_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  teacher_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  student_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  sections_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  degrees_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS sections_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS degrees_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS admin_ids JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS enrollment_requests_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS challan_settings JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.course_tokens (
  course_id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  is_public_link_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_invitations (
  token TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  course_id INTEGER,
  degree_program TEXT DEFAULT 'BS',
  department TEXT DEFAULT 'Computer Science',
  used BOOLEAN NOT NULL DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ip_rate_limits (
  ip TEXT PRIMARY KEY,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  first_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  banned_until TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.plan_upgrade_requests (
  id TEXT PRIMARY KEY,
  academy_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  requested_tier TEXT NOT NULL,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly',
  amount_pkr INTEGER NOT NULL DEFAULT 0,
  transaction_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  screenshot_url TEXT DEFAULT '',
  notes TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.course_plans (
  course_id INTEGER PRIMARY KEY,
  tier TEXT NOT NULL DEFAULT 'free',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

