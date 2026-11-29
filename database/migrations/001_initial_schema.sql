-- Keylany Hotel Aswan — PostgreSQL / SQLite Compatible Initial Schema

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'manager', 'reception_staff', 'content_editor')),
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS room_types (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  physical_inventory INTEGER NOT NULL DEFAULT 1,
  max_adults INTEGER NOT NULL DEFAULT 2,
  max_children INTEGER NOT NULL DEFAULT 1,
  max_occupancy INTEGER NOT NULL DEFAULT 2,
  size_sqm INTEGER,
  names_json TEXT NOT NULL,
  short_descriptions_json TEXT NOT NULL,
  descriptions_json TEXT NOT NULL,
  bed_configs_json TEXT NOT NULL,
  facilities_json TEXT NOT NULL,
  default_price_egp REAL NOT NULL,
  default_price_usd REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS room_images (
  id TEXT PRIMARY KEY,
  room_type_id TEXT NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_json TEXT NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_placeholder INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pricing_seasons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  names_json TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 10,
  is_active INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS seasonal_room_prices (
  id TEXT PRIMARY KEY,
  season_id TEXT NOT NULL REFERENCES pricing_seasons(id) ON DELETE CASCADE,
  room_type_id TEXT NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
  price_egp REAL NOT NULL,
  price_usd REAL NOT NULL,
  UNIQUE(season_id, room_type_id)
);

CREATE TABLE IF NOT EXISTS booking_requests (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  nationality_category TEXT NOT NULL CHECK (nationality_category IN ('egyptian', 'international')),
  currency TEXT NOT NULL CHECK (currency IN ('EGP', 'USD')),
  arrival_date TEXT NOT NULL,
  departure_date TEXT NOT NULL,
  nights INTEGER NOT NULL,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL DEFAULT 0,
  rooms_count INTEGER NOT NULL DEFAULT 1,
  room_type_id TEXT NOT NULL REFERENCES room_types(id),
  room_name_snapshot TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_email TEXT,
  guest_notes TEXT,
  locale TEXT NOT NULL DEFAULT 'en',
  nightly_breakdown_json TEXT NOT NULL,
  average_nightly_rate REAL NOT NULL,
  estimated_total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'new_request' CHECK (
    status IN (
      'new_request',
      'under_review',
      'available',
      'awaiting_deposit',
      'deposit_received',
      'confirmed',
      'cancelled',
      'completed'
    )
  ),
  deposit_amount REAL NOT NULL DEFAULT 0,
  deposit_currency TEXT,
  deposit_verified INTEGER NOT NULL DEFAULT 0,
  deposit_verified_at TEXT,
  assigned_staff_id TEXT REFERENCES users(id),
  internal_notes TEXT,
  whatsapp_sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS room_inventory_blocks (
  id TEXT PRIMARY KEY,
  room_type_id TEXT NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  blocked_rooms INTEGER NOT NULL DEFAULT 1,
  reason TEXT NOT NULL,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tours (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('sightseeing', 'transfer')),
  titles_json TEXT NOT NULL,
  descriptions_json TEXT NOT NULL,
  notes_json TEXT NOT NULL,
  price REAL NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  pricing_unit_json TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS gallery_images (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('hotel', 'rooms', 'gallery', 'tours', 'branding')),
  image_url TEXT NOT NULL,
  title_json TEXT NOT NULL,
  alt_json TEXT NOT NULL,
  is_placeholder INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  questions_json TEXT NOT NULL,
  answers_json TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_by TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES users(id),
  actor_email TEXT,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_booking_requests_dates ON booking_requests (arrival_date, departure_date, status);
CREATE INDEX IF NOT EXISTS idx_booking_requests_room ON booking_requests (room_type_id, status);
CREATE INDEX IF NOT EXISTS idx_inventory_blocks_dates ON room_inventory_blocks (room_type_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_seasons_dates ON pricing_seasons (is_active, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at);
