# Setup Guide — Keylany Hotel Aswan

## Prerequisites
- **Node.js 20+ LTS** and **npm**
- Optional for production: **PostgreSQL 15+** or **Supabase** project

## 1. Install Dependencies
```bash
cd keylany-hotel-aswan
npm install
```

## 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Set `AUTH_SECRET` to a long random string (`openssl rand -hex 32`).

### Database Mode
- **Local Development (Zero-Config SQLite):** Leave `DATABASE_URL` empty (or set `DB_DRIVER=sqlite`). On first run, the app automatically runs schema initialization and seeds initial rooms, seasonal rates, tours, FAQs, settings, and staff accounts into `data/keylany.db`.
- **PostgreSQL / Supabase:** Set `DB_DRIVER=postgres` and `DATABASE_URL=postgresql://...`. Apply `database/migrations/001_initial_schema.sql` and `database/seed/001_seed_data.sql`.

## 3. Default Development Admin Accounts
Created by the seed script (change passwords immediately before production):
- **Super Admin:** `ابوسندس` (or `admin@keylanyhotel.com`) / `741523`
- **Manager:** `manager@keylanyhotel.com` / `KeylanyManager!2026`
- **Reception Staff:** `reception@keylanyhotel.com` / `KeylanyReception!2026`
- **Content Editor:** `editor@keylanyhotel.com` / `KeylanyEditor!2026`

## 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the management dashboard.

## 5. Run Verification Checks
```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## 6. Uploading Official Hotel Photographs
1. Log in to `/admin` -> **Gallery & Media** (or **Rooms**).
2. Upload verified photographs provided by the hotel owner into the corresponding categories (`hotel`, `rooms`, `gallery`, `tours`, `branding`).
3. Mark uploaded photos as primary or reorder them; placeholder banners automatically clear once real photos replace placeholders.
