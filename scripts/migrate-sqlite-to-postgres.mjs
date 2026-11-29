/**
 * SQLite -> PostgreSQL / Supabase Migration Utility for KEYLANY HOTEL ASWAN
 * Usage:
 *   DATABASE_URL="postgres://..." node scripts/migrate-sqlite-to-postgres.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";

const sqlitePath =
  process.env.SQLITE_PATH || path.join(process.cwd(), "data", "keylany.db");
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("Error: DATABASE_URL environment variable is required.");
  process.exit(1);
}
if (!fs.existsSync(sqlitePath)) {
  console.error(`Error: SQLite file not found at ${sqlitePath}`);
  process.exit(1);
}

const sqlite = new DatabaseSync(sqlitePath);
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes("localhost") ? undefined : { rejectUnauthorized: false },
});

const TABLES_IN_ORDER = [
  "users",
  "room_types",
  "room_images",
  "pricing_seasons",
  "seasonal_room_prices",
  "booking_requests",
  "room_inventory_blocks",
  "tours",
  "tour_booking_requests",
  "gallery_images",
  "faqs",
  "site_settings",
  "media_assets",
  "site_content_versions",
  "seo_overrides",
  "seo_redirects",
  "guest_reviews",
  "improvement_tasks",
  "health_scans",
  "pricing_history_logs",
  "audit_logs",
];

async function run() {
  const client = await pool.connect();
  try {
    const migrationsDir = path.join(process.cwd(), "database", "migrations");
    const sqlFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort();

    for (const f of sqlFiles) {
      const sql = fs.readFileSync(path.join(migrationsDir, f), "utf8");
      await client.query(sql);
      console.log(`Applied migration ${f}`);
    }

    const pgAlterStatements = [
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions_json TEXT",
      "ALTER TABLE room_types ADD COLUMN IF NOT EXISTS allow_couple_shared_bed INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE room_types ADD COLUMN IF NOT EXISTS group_discount_pct REAL NOT NULL DEFAULT 0",
      "ALTER TABLE room_types ADD COLUMN IF NOT EXISTS extra_guest_fee_egp REAL NOT NULL DEFAULT 0",
      "ALTER TABLE room_types ADD COLUMN IF NOT EXISTS extra_guest_fee_usd REAL NOT NULL DEFAULT 0",
      "ALTER TABLE booking_requests ADD COLUMN IF NOT EXISTS couple_shared_bed INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE booking_requests ADD COLUMN IF NOT EXISTS transfer_receipt_url TEXT",
      "ALTER TABLE booking_requests ADD COLUMN IF NOT EXISTS payment_reference TEXT",
      "ALTER TABLE booking_requests ADD COLUMN IF NOT EXISTS remaining_amount REAL NOT NULL DEFAULT 0",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS duration_json TEXT",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS departure_time TEXT",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS private_price REAL",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS max_guests INTEGER NOT NULL DEFAULT 12",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS available_seats INTEGER NOT NULL DEFAULT 12",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS includes_json TEXT",
      "ALTER TABLE tours ADD COLUMN IF NOT EXISTS excludes_json TEXT",
      "ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS seo_filename TEXT",
      "ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS caption_json TEXT",
      "ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS keywords_json TEXT",
      "ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'all'",
      "ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check",
      "ALTER TABLE booking_requests DROP CONSTRAINT IF EXISTS booking_requests_status_check",
      "ALTER TABLE media_assets DROP CONSTRAINT IF EXISTS media_assets_permission_status_check",
    ];
    for (const stmt of pgAlterStatements) {
      await client.query(stmt);
    }

    await client.query("BEGIN");
    for (const table of TABLES_IN_ORDER) {
      const exists = sqlite
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?")
        .get(table);
      if (!exists) continue;

      const rows = sqlite.prepare(`SELECT * FROM ${table}`).all();
      if (rows.length === 0) continue;

      const cols = Object.keys(rows[0]);
      const colList = cols.join(", ");
      const placeholders = cols.map((_, idx) => `$${idx + 1}`).join(", ");
      const pkCol = table === "site_settings" ? "key" : table === "seo_overrides" ? "page_key" : "id";

      for (const row of rows) {
        const vals = cols.map((c) => row[c] ?? null);
        await client.query(
          `INSERT INTO ${table} (${colList}) VALUES (${placeholders}) ON CONFLICT (${pkCol}) DO NOTHING`,
          vals
        );
      }
      console.log(`Migrated ${rows.length} rows -> ${table}`);
    }
    await client.query("COMMIT");
    console.log("Migration completed cleanly.");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Migration failed:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
