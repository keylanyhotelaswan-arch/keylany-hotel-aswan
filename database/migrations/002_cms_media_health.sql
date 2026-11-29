-- Migration 002: Media Library Permissions, Visual CMS Versioning, and Website Health & Improvement Center

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (
    category IN (
      'single_room',
      'double_room',
      'triple_room',
      'quadruple_room',
      'five_person_suite',
      'private_bathrooms',
      'reception',
      'facilities',
      'general_gallery',
      'tours',
      'branding'
    )
  ),
  room_type_id TEXT REFERENCES room_types(id) ON DELETE SET NULL,
  image_url TEXT NOT NULL,
  title_json TEXT NOT NULL,
  alt_json TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'owner_upload' CHECK (
    source_type IN ('owner_upload', 'booking_export', 'placeholder', 'other_authorized')
  ),
  source_url TEXT,
  width INTEGER,
  height INTEGER,
  file_size_bytes INTEGER,
  mime_type TEXT,
  permission_status TEXT NOT NULL DEFAULT 'pending_authorization' CHECK (
    permission_status IN ('approved', 'pending_authorization', 'unapproved')
  ),
  is_placeholder INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 10,
  uploaded_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_content_versions (
  id TEXT PRIMARY KEY,
  version_number INTEGER NOT NULL,
  label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  content_json TEXT NOT NULL,
  created_by TEXT REFERENCES users(id),
  approved_by TEXT REFERENCES users(id),
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS improvement_tasks (
  id TEXT PRIMARY KEY,
  scan_id TEXT NOT NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  recommendation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (
    status IN ('pending_approval', 'approved', 'implemented', 'verified', 'rejected')
  ),
  approved_by TEXT REFERENCES users(id),
  resolution_notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS health_scans (
  id TEXT PRIMARY KEY,
  triggered_by TEXT REFERENCES users(id),
  overall_score INTEGER NOT NULL,
  summary_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_media_assets_cat ON media_assets (category, permission_status);
CREATE INDEX IF NOT EXISTS idx_content_versions_status ON site_content_versions (status, version_number);
CREATE INDEX IF NOT EXISTS idx_improvement_tasks_status ON improvement_tasks (status, severity);
