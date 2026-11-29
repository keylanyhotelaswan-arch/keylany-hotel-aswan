-- Migration 003: Enterprise Hotel Management, Tour/Transfer Requests, SEO Manager & Guest Reviews

CREATE TABLE IF NOT EXISTS tour_booking_requests (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  request_type TEXT NOT NULL CHECK (request_type IN ('sightseeing', 'transfer')),
  tour_id TEXT REFERENCES tours(id) ON DELETE SET NULL,
  tour_title_snapshot TEXT NOT NULL,
  linked_booking_ref TEXT,
  guest_name TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_email TEXT,
  service_date TEXT NOT NULL,
  guests_count INTEGER NOT NULL DEFAULT 1,
  is_private INTEGER NOT NULL DEFAULT 0,
  pickup_location TEXT,
  destination TEXT,
  vehicle_type TEXT,
  estimated_total REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS seo_overrides (
  page_key TEXT PRIMARY KEY,
  canonical_url TEXT,
  robots_index INTEGER NOT NULL DEFAULT 1,
  title_json TEXT NOT NULL,
  description_json TEXT NOT NULL,
  keywords_json TEXT NOT NULL,
  og_image TEXT,
  updated_by TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS seo_redirects (
  id TEXT PRIMARY KEY,
  source_path TEXT NOT NULL UNIQUE,
  target_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302)),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guest_reviews (
  id TEXT PRIMARY KEY,
  guest_name TEXT NOT NULL,
  guest_country TEXT NOT NULL DEFAULT 'Egypt',
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment_json TEXT NOT NULL,
  room_slug TEXT,
  stay_date TEXT,
  is_featured INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pricing_history_logs (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('room_default', 'season_rates')),
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  changed_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tour_requests_status ON tour_booking_requests (status, service_date);
CREATE INDEX IF NOT EXISTS idx_pricing_history_entity ON pricing_history_logs (entity_type, entity_id);
