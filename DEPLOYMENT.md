# Deployment Guide — Keylany Hotel Aswan

## Recommended Production Stack
- **Application Hosting:** Vercel (Next.js App Router)
- **Database:** Supabase PostgreSQL (or managed PostgreSQL 15+)
- **Media Storage:** Supabase Storage bucket (`hotel-media`, public read, authenticated admin write) or persistent volume
- **Domain Candidates (check registrar availability before purchase):**
  - `keylanyhotel.com`
  - `keylanyaswan.com`
  - `keylanyhotelaswan.com`

---

## Step 1: Provision PostgreSQL (Supabase)
1. Create a new Supabase project in the closest region (`eu-central-1` / Frankfurt or `me-south-1` / Bahrain for low latency to Egypt).
2. Run `database/migrations/001_initial_schema.sql` in the SQL Editor.
3. Run `database/seed/001_seed_data.sql` to populate initial rooms, 2026–2027 seasons, tours, FAQs, and settings.
4. Create an initial `super_admin` account via the seed script or CLI, then **immediately rotate all default passwords**.

## Step 2: Configure Environment Variables on Vercel
Set the following in Vercel Project Settings -> Environment Variables:
- `NEXT_PUBLIC_SITE_URL=https://keylanyhotel.com`
- `DB_DRIVER=postgres`
- `DATABASE_URL=postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres?sslmode=require`
- `AUTH_SECRET=<64-char-cryptographic-random-hex>`
- `STORAGE_PROVIDER=supabase` (when using Supabase Storage)
- `SUPABASE_URL=https://[PROJECT].supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY=<service-role-key>`
- `ADMIN_SEED_DISABLED=true` (in production)

## Step 3: Domain & SSL Configuration
1. Add your chosen domain in Vercel -> Domains.
2. Point the registrar DNS records (`A` `@` -> Vercel IP, `CNAME` `www` -> `cname.vercel-dns.com`).
3. Vercel automatically provisions and renews Let's Encrypt TLS/SSL certificates (HTTPS enforced).

## Step 4: Production Build Verification
```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

## Step 5: Backup & Security Checklist
- Enable daily automated PostgreSQL snapshots (Supabase Point-in-Time Recovery / pg_dump cron to encrypted S3).
- Rotate `AUTH_SECRET` and default seeded staff passwords before go-live.
- Verify `robots.txt` (`Disallow: /admin`, `Disallow: /api`) and `sitemap.xml` resolve at the production domain.
- Monitor `audit_logs` periodically for role changes, pricing edits, and booking confirmations.
