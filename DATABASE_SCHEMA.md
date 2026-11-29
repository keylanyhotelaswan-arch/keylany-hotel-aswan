# Database Schema — Keylany Hotel Aswan

## Overview
The database is designed for **PostgreSQL** (`database/migrations/001_initial_schema.sql`) and runs locally out-of-the-box on **SQLite** when no PostgreSQL `DATABASE_URL` is configured. All monetary values are stored in explicit currency columns (`EGP` for Egyptian guests, `USD` for international guests) with zero automatic currency mixing.

---

## Tables

### 1. `users`
Stores administrative and hotel staff accounts for RBAC.
- `id` (UUID / TEXT PK)
- `email` (TEXT UNIQUE NOT NULL)
- `full_name` (TEXT NOT NULL)
- `password_hash` (TEXT NOT NULL — scrypt `salt:hash`)
- `role` (TEXT CHECK IN `'super_admin' | 'manager' | 'reception_staff' | 'content_editor'`)
- `is_active` (BOOLEAN / INTEGER DEFAULT 1)
- `last_login_at` (TIMESTAMP)
- `created_at`, `updated_at`

### 2. `room_types`
Dynamic room categories managed from the Admin Dashboard.
- `id` (TEXT PK)
- `slug` (TEXT UNIQUE NOT NULL)
- `sort_order` (INTEGER DEFAULT 0)
- `is_active` (BOOLEAN DEFAULT 1)
- `physical_inventory` (INTEGER NOT NULL DEFAULT 1)
- `max_adults` (INTEGER NOT NULL DEFAULT 2)
- `max_children` (INTEGER NOT NULL DEFAULT 1)
- `max_occupancy` (INTEGER NOT NULL DEFAULT 2)
- `size_sqm` (INTEGER)
- `names_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `short_descriptions_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `descriptions_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `bed_configs_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `facilities_json` (JSON/TEXT — array of facility keys/labels)
- `default_price_egp` (NUMERIC(10,2) NOT NULL)
- `default_price_usd` (NUMERIC(10,2) NOT NULL)
- `created_at`, `updated_at`

### 3. `room_images`
Ordered images per room type.
- `id` (TEXT PK)
- `room_type_id` (TEXT FK -> `room_types.id` ON DELETE CASCADE)
- `image_url` (TEXT NOT NULL)
- `alt_json` (JSON/TEXT — localized alt text)
- `is_primary` (BOOLEAN DEFAULT 0)
- `sort_order` (INTEGER DEFAULT 0)
- `is_placeholder` (BOOLEAN DEFAULT 1)
- `created_at`

### 4. `pricing_seasons`
Configurable seasonal date ranges.
- `id` (TEXT PK)
- `name` (TEXT NOT NULL)
- `names_json` (JSON/TEXT — localized season display names)
- `start_date` (DATE / TEXT `YYYY-MM-DD` NOT NULL)
- `end_date` (DATE / TEXT `YYYY-MM-DD` NOT NULL)
- `priority` (INTEGER NOT NULL DEFAULT 10)
- `is_active` (BOOLEAN DEFAULT 1)
- `notes` (TEXT)
- `created_at`, `updated_at`

### 5. `seasonal_room_prices`
Exact nightly prices per season and room category.
- `id` (TEXT PK)
- `season_id` (TEXT FK -> `pricing_seasons.id` ON DELETE CASCADE)
- `room_type_id` (TEXT FK -> `room_types.id` ON DELETE CASCADE)
- `price_egp` (NUMERIC(10,2) NOT NULL)
- `price_usd` (NUMERIC(10,2) NOT NULL)
- `UNIQUE(season_id, room_type_id)`

### 6. `booking_requests`
Tracks the full reception-verified booking workflow.
- `id` (TEXT PK)
- `reference_code` (TEXT UNIQUE NOT NULL, e.g., `KHA-2026-0001`)
- `nationality_category` (TEXT CHECK IN `'egyptian' | 'international'`)
- `currency` (TEXT CHECK IN `'EGP' | 'USD'`)
- `arrival_date` (TEXT `YYYY-MM-DD` NOT NULL)
- `departure_date` (TEXT `YYYY-MM-DD` NOT NULL)
- `nights` (INTEGER NOT NULL)
- `adults` (INTEGER NOT NULL)
- `children` (INTEGER NOT NULL DEFAULT 0)
- `rooms_count` (INTEGER NOT NULL DEFAULT 1)
- `room_type_id` (TEXT FK -> `room_types.id`)
- `room_name_snapshot` (TEXT NOT NULL)
- `guest_name` (TEXT NOT NULL)
- `guest_phone` (TEXT NOT NULL)
- `guest_email` (TEXT)
- `guest_notes` (TEXT)
- `locale` (TEXT DEFAULT `'en'`)
- `nightly_breakdown_json` (JSON/TEXT — per-night date, season name, unit rate)
- `average_nightly_rate` (NUMERIC(10,2) NOT NULL)
- `estimated_total` (NUMERIC(10,2) NOT NULL)
- `status` (TEXT CHECK IN `'new_request' | 'under_review' | 'available' | 'awaiting_deposit' | 'deposit_received' | 'confirmed' | 'cancelled' | 'completed'`)
- `deposit_amount` (NUMERIC(10,2) DEFAULT 0)
- `deposit_currency` (TEXT)
- `deposit_verified` (BOOLEAN DEFAULT 0)
- `deposit_verified_at` (TIMESTAMP)
- `assigned_staff_id` (TEXT FK -> `users.id`)
- `internal_notes` (TEXT)
- `whatsapp_sent_at` (TIMESTAMP)
- `created_at`, `updated_at`

### 7. `room_inventory_blocks`
Date-specific maintenance blocks or manual inventory adjustments.
- `id` (TEXT PK)
- `room_type_id` (TEXT FK -> `room_types.id` ON DELETE CASCADE)
- `start_date` (TEXT `YYYY-MM-DD` NOT NULL)
- `end_date` (TEXT `YYYY-MM-DD` NOT NULL — inclusive or exclusive; documented as `[start_date, end_date)` stay nights)
- `blocked_rooms` (INTEGER NOT NULL DEFAULT 1)
- `reason` (TEXT NOT NULL)
- `created_by` (TEXT FK -> `users.id`)
- `created_at`

### 8. `tours`
Editable sightseeing tours and transfers catalog.
- `id` (TEXT PK)
- `slug` (TEXT UNIQUE NOT NULL)
- `category` (TEXT CHECK IN `'sightseeing' | 'transfer'`)
- `titles_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `descriptions_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `notes_json` (JSON/TEXT — `{ ar, en, de, fr, zh }`)
- `price` (NUMERIC(10,2) NOT NULL)
- `currency` (TEXT NOT NULL DEFAULT `'USD'`)
- `pricing_unit_json` (JSON/TEXT — e.g. per trip / per person / per hour)
- `image_url` (TEXT NOT NULL)
- `is_active` (BOOLEAN DEFAULT 1)
- `sort_order` (INTEGER DEFAULT 0)
- `created_at`, `updated_at`

### 9. `gallery_images`
Managed hotel photo gallery across categories (`hotel`, `rooms`, `gallery`, `tours`, `branding`).
- `id` (TEXT PK)
- `category` (TEXT CHECK IN `'hotel' | 'rooms' | 'gallery' | 'tours' | 'branding'`)
- `image_url` (TEXT NOT NULL)
- `title_json` (JSON/TEXT)
- `alt_json` (JSON/TEXT)
- `is_placeholder` (BOOLEAN DEFAULT 1)
- `is_active` (BOOLEAN DEFAULT 1)
- `sort_order` (INTEGER DEFAULT 0)
- `created_at`

### 10. `faqs`
Editable multilingual FAQs.
- `id` (TEXT PK)
- `questions_json` (JSON/TEXT)
- `answers_json` (JSON/TEXT)
- `is_active` (BOOLEAN DEFAULT 1)
- `sort_order` (INTEGER DEFAULT 0)
- `created_at`, `updated_at`

### 11. `site_settings`
Key-value / structured hotel configuration (contact info, check-in/out, hero copy, social links, promotions).
- `key` (TEXT PK)
- `value_json` (JSON/TEXT NOT NULL)
- `updated_by` (TEXT FK -> `users.id`)
- `updated_at`

### 12. `audit_logs`
Immutable log of administrative mutations.
- `id` (TEXT PK)
- `actor_id` (TEXT FK -> `users.id`)
- `actor_email` (TEXT)
- `actor_role` (TEXT)
- `action` (TEXT NOT NULL)
- `entity_type` (TEXT NOT NULL)
- `entity_id` (TEXT)
- `details_json` (JSON/TEXT)
- `created_at`
