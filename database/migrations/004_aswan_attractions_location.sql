-- Migration 004: Aswan Geo-Location Portal, Nearby Distances & Tourist Attractions (SQLite & PostgreSQL compatible)

CREATE TABLE IF NOT EXISTS aswan_attractions (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('monuments', 'islands_nature', 'nubian_heritage', 'markets_leisure', 'transport')),
  show_in_nearby INTEGER NOT NULL DEFAULT 0,
  show_in_attractions INTEGER NOT NULL DEFAULT 1,
  names_json TEXT NOT NULL,
  short_descriptions_json TEXT NOT NULL,
  descriptions_json TEXT NOT NULL,
  alt_texts_json TEXT NOT NULL,
  distance_label TEXT NOT NULL,
  distance_km REAL NOT NULL DEFAULT 1.0,
  is_indicative INTEGER NOT NULL DEFAULT 1,
  walk_time_json TEXT,
  drive_time_json TEXT,
  transport_mode_json TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  maps_url TEXT NOT NULL,
  image_url TEXT NOT NULL,
  gallery_json TEXT NOT NULL DEFAULT '[]',
  linked_tour_slugs_json TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 10,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_aswan_attractions_active ON aswan_attractions (is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_aswan_attractions_category ON aswan_attractions (category, show_in_nearby, show_in_attractions);
