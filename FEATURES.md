# Keylany Hotel Aswan — Feature Specification

## 1. Public Hospitality Website
- **Routes:**
  - `/` — Editorial homepage with hero, guest nationality & date quick-search bar, featured rooms, hospitality highlights, Aswan location preview, tours highlight, and clear booking process overview.
  - `/about` — Story & hospitality ethos of Keylany Hotel Aswan in Downtown Aswan.
  - `/rooms` — Dynamic room catalog from database with interactive guest category selector (Egyptian `EGP` vs International `USD`) and date-aware seasonal rates.
  - `/rooms/[slug]` — Full room details, gallery, bed config, occupancy, amenities, seasonal rate preview, and direct booking link.
  - `/gallery` — Categorized photo gallery with lightbox preview and clear replaceable-placeholder indicators when official owner photos have not yet been uploaded.
  - `/tours` — Sightseeing Tours & Transfers & Transportation catalog with per-service pricing, notes, and direct WhatsApp inquiry buttons.
  - `/services` — Verified hotel facilities (Free Wi-Fi, A/C rooms, Private bathrooms, 24-hour reception, Daily housekeeping, Drinks & meal services, Family rooms/suites, Central downtown location).
  - `/location` — Downtown Aswan address (25 El Keylany St, New Street), directions, and direct Google Maps integration.
  - `/contact` — Direct phone (`+20 1124809095`), WhatsApp, check-in (`1:00 PM`) / check-out (`11:00 AM`), and contact inquiry form.
  - `/booking` — Interactive booking request flow with live seasonal breakdown, nationality enforcement, summary card, request submission to DB, and pre-filled WhatsApp handoff.
  - `/faq` — Dynamic multilingual FAQ accordion.

## 2. Dual-Nationality & Seasonal Pricing Engine
- Enforces selection between **Egyptian Guest (`EGP`)** and **International Guest (`USD`)** before pricing is displayed.
- Never auto-converts or mixes currencies in a booking total.
- **Seeded Seasons:**
  - *Nov–Dec 2026* (`2026-11-01` to `2026-12-31`) — Single 900 EGP, Double 1,000 EGP, Triple 1,500 EGP, Quadruple 2,000 EGP, Five-Person Suite 2,500 EGP.
  - *Jan–Apr 2027* (`2027-01-01` to `2027-04-30`) — Single 1,000 EGP, Double 1,200 EGP, Triple 1,800 EGP, Quadruple 2,400 EGP, Five-Person Suite 3,000 EGP.
  - *International USD Rates* — Single $25, Double $30, Triple $35, Quadruple $45, Five-Person Suite $50 (editable per season & default).
- Multi-season stays calculate each individual night against its applicable season and return a transparent night-by-night breakdown.
- Server-side price validation on submission rejects tampered totals and detects missing/invalid rates.

## 3. Booking Request & Verification Workflow
- **Workflow:** `Customer Request` -> `WhatsApp` -> `Reception Review` -> `Availability Approval` -> `Deposit` -> `Staff Verification` -> `Confirmed Booking`.
- **8 Statuses:** `new_request`, `under_review`, `available`, `awaiting_deposit`, `deposit_received`, `confirmed`, `cancelled`, `completed`.
- Pending/WhatsApp requests never auto-confirm or deduct physical inventory.
- Only `confirmed` bookings and authorized `room_inventory_blocks` reduce available rooms, protected with transactional overbooking checks.

## 4. Multilingual Architecture (5 Languages)
- **Supported:** Arabic (`ar`, RTL), English (`en`, LTR), German (`de`, LTR), French (`fr`, LTR), Simplified Chinese (`zh`, LTR).
- Persistent cookie-based locale switcher in the header, complete UI & content translations, and language-specific SEO metadata.

## 5. Role-Based Admin Dashboard (`/admin`)
- **Roles:** `super_admin`, `manager`, `reception_staff`, `content_editor`.
- **Modules:**
  - Overview KPIs (new requests, confirmed stays, today/upcoming arrivals & departures, occupancy).
  - Booking Management (search, status filters, availability check, status transitions, deposit verification, staff attribution, internal notes).
  - Dynamic Room CRUD (names in 5 languages, descriptions, occupancy, bed config, inventory, facilities, default prices, photos).
  - Seasonal Pricing Matrix CRUD (unlimited seasons, date overlap/priority handling, EGP & USD rates per room).
  - Availability Calendar & Maintenance Blocks.
  - Tours & Transportation CRUD (reorder, activate/deactivate, edit prices/units/descriptions).
  - Gallery & Image Import Manager (`/public/images/{hotel,rooms,gallery,tours,branding}`).
  - Content, Site Settings, Promotions & FAQ Editor.
  - Staff & Role Management + Audit Log Viewer (`super_admin` / `manager`).
