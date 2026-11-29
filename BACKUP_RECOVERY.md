# Backup & Recovery Strategy — Keylany Hotel Aswan

## 1. Covered Assets & Records
- **Database Tables:** `room_types`, `room_images`, `pricing_seasons`, `seasonal_room_prices`, `booking_requests`, `room_inventory_blocks`, `tours`, `media_assets`, `site_content_versions`, `faqs`, `site_settings`, `improvement_tasks`, `audit_logs`, `users`.
- **Uploaded Media Files:** `/public/images/uploads/` (local storage) or Supabase Storage bucket (`hotel-media`).

---

## 2. Export Backup from Admin Dashboard
- Only `super_admin` (`settings:manage`) can trigger a full JSON database export via **Admin Dashboard -> Health & Improvement -> Export Full Backup (JSON)** (`GET /api/admin/backup`).
- Password hashes (`users.password_hash`) are intentionally excluded from JSON exports.
- Every backup export is recorded in `audit_logs` (`action: "backup.export"`).

---

## 3. Automated Production Backups (PostgreSQL / Supabase)
1. Enable daily automated PostgreSQL snapshots and Point-in-Time Recovery (PITR) on Supabase.
2. Optionally schedule nightly `pg_dump --format=custom --no-owner` to encrypted object storage.
3. Back up `/public/images/uploads/` (if using local filesystem) or enable bucket versioning on Supabase Storage.

---

## 4. Safe Recovery Procedures
### Website Content Rollback (Zero-Downtime)
1. Open `/admin` -> **Visual Editor & Versions**.
2. Locate any prior `archived` content snapshot in **Website Content Version History**.
3. Click **Rollback** (`PATCH /api/admin/cms`). Content rolls back immediately without touching pricing or booking records.

### Full Database Restore
1. Stop application writes (maintenance mode).
2. Restore PostgreSQL snapshot (`pg_restore`) or replace `data/keylany.db` from a verified snapshot.
3. Restore uploaded media files into `public/images/uploads/` or Supabase Storage.
4. Run `GET /api/admin/health` (or click **Run Website Health Scan**) to verify database connectivity and asset integrity.
