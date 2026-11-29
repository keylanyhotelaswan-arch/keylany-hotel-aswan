# Keylany Hotel Aswan — Project Plan & Architecture

## 1. Project Overview
**Property:** Keylany Hotel Aswan (فندق الكيلاني – أسوان)  
**Location:** 25 El Keylany Street, New Street, next to El Keylany Shrine and opposite Dark Store, Downtown Aswan, Egypt  
**Reception & WhatsApp:** `+20 1124809095` (`https://wa.me/201124809095`)  
**Objective:** Production-ready hospitality website, dynamic dual-nationality & seasonal pricing engine, WhatsApp-assisted booking request workflow with staff verification, room inventory & availability management, editable tours & transportation catalog, 5-language support (AR RTL, EN, DE, FR, ZH), and a role-based Admin Dashboard.

---

## 2. Workspace Inspection Findings
- Initial workspace (`C:\Users\z240\.gemini\antigravity\scratch`) contained no existing project files.
- A dedicated project directory `keylany-hotel-aswan` was initialized from scratch.
- Missing external credentials identified and abstracted behind environment variables & clean interfaces:
  - Production PostgreSQL / Supabase connection (`DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
  - Media storage provider (local `/public/images/...` + admin upload pipeline in local/self-hosted mode; Supabase Storage interface ready via `STORAGE_PROVIDER=supabase`).
  - Official property photographs from the hotel owner (placeholders clearly marked as replaceable until authorized hotel photography is uploaded via `/admin`).

---

## 3. Technical Architecture

### Frontend
- **Framework:** Next.js (App Router) with React & TypeScript.
- **Styling:** Tailwind CSS with custom CSS design tokens (`deep-navy`, `aswan-gold`, `warm-sand`, `ivory-white`, `charcoal-ink`).
- **Typography:** Editorial serif display (`Cormorant Garamond` / `Amiri` for Arabic) paired with clean UI sans (`Plus Jakarta Sans` / `Cairo` for Arabic / `Noto Sans SC` for Chinese).
- **Internationalization:** Cookie + URL/path-aware 5-language system (`ar`, `en`, `de`, `fr`, `zh`) with full RTL layout switching (`dir="rtl"`) for Arabic and LTR for all other languages.

### Backend & API Layer
- **Runtime:** Next.js Route Handlers (`src/app/api/...`) and Server Components / Server Actions.
- **Auth & RBAC:** Server-side signed HTTP-only session cookies (HMAC-SHA256 / JWT with scrypt password hashing), enforcing role checks (`super_admin`, `manager`, `reception_staff`, `content_editor`) on every API route and mutation.
- **Business Logic Modules (`src/features/`):**
  - `rooms`: Dynamic room types, facilities, localized descriptions, physical inventory, ordered photos.
  - `pricing`: Dual-nationality (Egyptian `EGP` vs International `USD`) & night-by-night seasonal pricing engine, never mixing currencies or trusting client-submitted totals.
  - `booking`: Request creation, server-side rate calculation, status lifecycle (`new_request` -> `under_review` -> `available` -> `awaiting_deposit` -> `deposit_received` -> `confirmed` / `cancelled` / `completed`), and dynamic WhatsApp payload builder.
  - `availability`: Date-level inventory computation (`physical_rooms - confirmed_bookings - blocked_rooms`), overbooking prevention, and maintenance blocks.
  - `tours`: Editable sightseeing tours and transportation catalog with WhatsApp inquiry links.
  - `admin`: Overview KPIs, booking workflow management, CRUD tools, media gallery manager, site settings, FAQ manager, user management, and immutable audit logs.
  - `localization`: Typed translation dictionaries and localized content resolution.

### Database Architecture
- **Production Target:** PostgreSQL / Supabase (`database/migrations/001_initial_schema.sql`, `database/seed/001_seed_data.sql`).
- **Local Development / Zero-Config Fallback:** Persistent SQLite database (`data/keylany.db`) sharing the exact relational schema, transactional locking, and automated seed bootstrap when `DATABASE_URL` is not provided.

---

## 4. Design System & Responsive Layout
- **Palette:**
  - Deep Navy (`#0F1E36`, `#162A4A`) — authority, trust, header/footer & primary surfaces.
  - Aswan Gold (`#C69C4D`, `#D8B467`) — refined hospitality accents, dividers, key CTAs.
  - Warm Sand (`#F6F1E7`, `#EAE0CE`) — Nubian/Nile warmth for alternating sections.
  - Crisp White (`#FFFFFF`) & Slate Ink (`#1E293B`, `#475569`) — high readability.
- **Breakpoints:** Mobile-first (`375px+`), Tablet (`768px+`), Desktop (`1024px+`, `1280px+`).
- **Components:** Reusable UI primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Modal`, `Alert`, `LanguageSwitcher`, `GuestCategoryBanner`, `WhatsAppAction`).

---

## 5. Implementation Milestones
1. **Milestone 1:** Workspace inspection, documentation, and Next.js + TypeScript + Tailwind setup.
2. **Milestone 2:** Design system, layout shell (Header, Footer, Mobile Nav, Language Switcher), and public pages.
3. **Milestone 3:** Database schema, migrations, seed data, and DB driver abstraction (PostgreSQL + SQLite).
4. **Milestone 4:** Dynamic room management & dual-nationality seasonal pricing engine.
5. **Milestone 5:** Availability engine & WhatsApp booking request workflow.
6. **Milestone 6:** Tours & transportation catalog (`/tours`).
7. **Milestone 7:** Role-based Admin Dashboard (`/admin`) with full CRUD, gallery manager, and audit logs.
8. **Milestone 8:** Complete 5-language localization (AR RTL, EN, DE, FR, ZH).
9. **Milestone 9:** SEO (`sitemap.xml`, `robots.txt`, JSON-LD Hotel schema, canonical/OG tags) & security hardening.
10. **Milestone 10:** Type checking, linting, automated tests, production build, and live browser QA.
