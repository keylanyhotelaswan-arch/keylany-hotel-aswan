import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  HOTEL_MAX_CAPACITY,
  HOTEL_TOTAL_UNITS,
  HOTEL_UNIT_DISTRIBUTION,
} from "@/config/room-inventory";
import { buildBookingWhatsAppMessage } from "@/features/booking/service";
import {
  calculateStayPrice,
  PricingValidationError,
} from "@/features/pricing/calculator";
import { allocateRoomsForGuests } from "@/features/rooms/allocator";
import { hasPermission, hashPassword, verifyPassword } from "@/lib/auth";
import type { PricingSeason, RoomType } from "@/types/hotel";

const doubleRoom: RoomType = {
  id: "room_double",
  slug: "double-room",
  sortOrder: 2,
  isActive: true,
  physicalInventory: 6,
  maxAdults: 2,
  maxChildren: 1,
  maxOccupancy: 2,
  allowCoupleSharedBed: false,
  sizeSqm: 22,
  names: { ar: "غرفة مزدوجة", en: "Double Room", de: "Doppelzimmer", fr: "Chambre Double", zh: "双人间" },
  shortDescriptions: { ar: "", en: "", de: "", fr: "", zh: "" },
  descriptions: { ar: "", en: "", de: "", fr: "", zh: "" },
  bedConfigs: { ar: "2 سرير فردي", en: "2 Single Beds", de: "", fr: "", zh: "" },
  facilities: ["free_wifi", "air_conditioning"],
  defaultPriceEgp: 1000,
  defaultPriceUsd: 30,
  images: [],
};

const seasons: PricingSeason[] = [
  {
    id: "season_nov_dec_2026",
    name: "Nov–Dec 2026",
    names: { ar: "نوفمبر–ديسمبر 2026", en: "Nov–Dec 2026", de: "Nov–Dez 2026", fr: "Nov–Déc 2026", zh: "2026年11–12月" },
    startDate: "2026-11-01",
    endDate: "2026-12-31",
    priority: 10,
    isActive: true,
    notes: null,
    prices: [{ id: "p1", seasonId: "season_nov_dec_2026", roomTypeId: "room_double", priceEgp: 1000, priceUsd: 30 }],
  },
  {
    id: "season_jan_apr_2027",
    name: "Jan–Apr 2027",
    names: { ar: "يناير–أبريل 2027", en: "Jan–Apr 2027", de: "Jan–Apr 2027", fr: "Jan–Avr 2027", zh: "2027年1–4月" },
    startDate: "2027-01-01",
    endDate: "2027-04-30",
    priority: 10,
    isActive: true,
    notes: null,
    prices: [{ id: "p2", seasonId: "season_jan_apr_2027", roomTypeId: "room_double", priceEgp: 1200, priceUsd: 30 }],
  },
];

describe("Dual-Nationality & Seasonal Pricing Engine", () => {
  it("prices Egyptian Double Room in November 2026 at 1,000 EGP/night", () => {
    const res = calculateStayPrice({
      room: doubleRoom,
      seasons,
      nationality: "egyptian",
      arrivalDate: "2026-11-10",
      departureDate: "2026-11-12",
      roomsCount: 1,
    });
    expect(res.currency).toBe("EGP");
    expect(res.nights).toBe(2);
    expect(res.averageNightlyRate).toBe(1000);
    expect(res.estimatedTotal).toBe(2000);
  });

  it("prices Egyptian Double Room in February 2027 at 1,200 EGP/night", () => {
    const res = calculateStayPrice({
      room: doubleRoom,
      seasons,
      nationality: "egyptian",
      arrivalDate: "2027-02-14",
      departureDate: "2027-02-17",
      roomsCount: 1,
    });
    expect(res.currency).toBe("EGP");
    expect(res.nights).toBe(3);
    expect(res.averageNightlyRate).toBe(1200);
    expect(res.estimatedTotal).toBe(3600);
  });

  it("splits multi-season stays night-by-night accurately across Dec 2026 and Jan 2027", () => {
    const res = calculateStayPrice({
      room: doubleRoom,
      seasons,
      nationality: "egyptian",
      arrivalDate: "2026-12-30",
      departureDate: "2027-01-02",
      roomsCount: 1,
    });
    expect(res.nights).toBe(3);
    expect(res.nightlyRates.map((n) => n.unitPrice)).toEqual([1000, 1000, 1200]);
    expect(res.estimatedTotal).toBe(3200);
  });

  it("prices International Double Room in USD at $30/night without currency mixing", () => {
    const res = calculateStayPrice({
      room: doubleRoom,
      seasons,
      nationality: "international",
      arrivalDate: "2027-02-01",
      departureDate: "2027-02-04",
      roomsCount: 2,
    });
    expect(res.currency).toBe("USD");
    expect(res.averageNightlyRate).toBe(30);
    expect(res.estimatedTotal).toBe(180);
  });

  it("applies dynamic Large Bed pricing: 900 EGP for 1 guest and Double Room rate for 2 guests", () => {
    const largeBedRoom: RoomType = {
      ...doubleRoom,
      id: "room_single",
      slug: "single-room",
      physicalInventory: 5,
      maxAdults: 2,
      maxChildren: 0,
      maxOccupancy: 2,
      allowCoupleSharedBed: true,
      defaultPriceEgp: 900,
      defaultPriceUsd: 25,
    };

    const oneGuestNov = calculateStayPrice({
      room: largeBedRoom,
      doubleRoom,
      seasons,
      nationality: "egyptian",
      arrivalDate: "2026-11-10",
      departureDate: "2026-11-12",
      roomsCount: 1,
      guestsCount: 1,
    });
    expect(oneGuestNov.pricingRuleApplied).toBe("large_bed_1_guest");
    expect(oneGuestNov.averageNightlyRate).toBe(900);
    expect(oneGuestNov.estimatedTotal).toBe(1800);

    const twoGuestsNov = calculateStayPrice({
      room: largeBedRoom,
      doubleRoom,
      seasons,
      nationality: "egyptian",
      arrivalDate: "2026-11-10",
      departureDate: "2026-11-12",
      roomsCount: 1,
      guestsCount: 2,
    });
    expect(twoGuestsNov.pricingRuleApplied).toBe("large_bed_2_guests_double_rate");
    expect(twoGuestsNov.averageNightlyRate).toBe(1000);
    expect(twoGuestsNov.estimatedTotal).toBe(2000);

    const twoGuestsFeb = calculateStayPrice({
      room: largeBedRoom,
      doubleRoom,
      seasons,
      nationality: "egyptian",
      arrivalDate: "2027-02-14",
      departureDate: "2027-02-16",
      roomsCount: 1,
      guestsCount: 2,
    });
    expect(twoGuestsFeb.pricingRuleApplied).toBe("large_bed_2_guests_double_rate");
    expect(twoGuestsFeb.averageNightlyRate).toBe(1200);
    expect(twoGuestsFeb.estimatedTotal).toBe(2400);
  });

  it("rejects missing seasonal price instead of silently falling back", () => {
    const incompleteSeason: PricingSeason = {
      ...seasons[0],
      prices: [],
    };
    expect(() =>
      calculateStayPrice({
        room: doubleRoom,
        seasons: [incompleteSeason],
        nationality: "egyptian",
        arrivalDate: "2026-11-10",
        departureDate: "2026-11-11",
        roomsCount: 1,
      })
    ).toThrow(PricingValidationError);
  });

  it("rejects invalid stay dates", () => {
    expect(() =>
      calculateStayPrice({
        room: doubleRoom,
        seasons,
        nationality: "egyptian",
        arrivalDate: "2026-11-12",
        departureDate: "2026-11-10",
        roomsCount: 1,
      })
    ).toThrow(PricingValidationError);
  });
});

describe("WhatsApp Booking Payload & RBAC Security", () => {
  it("builds dynamic WhatsApp booking request message", () => {
    const msg = buildBookingWhatsAppMessage({
      referenceCode: "KHA-2026-ABCD",
      guestName: "Ahmed Hassan",
      nationality: "egyptian",
      arrivalDate: "2026-11-20",
      departureDate: "2026-11-22",
      nights: 2,
      adults: 2,
      children: 0,
      roomTypeName: "Double Room",
      roomsCount: 1,
      averageNightlyRate: 1000,
      estimatedTotal: 2000,
      currency: "EGP",
    });
    expect(msg).toContain("Hotel: KEYLANY HOTEL ASWAN");
    expect(msg).toContain("Guest name: Ahmed Hassan");
    expect(msg).toContain("Estimated total: 2000 EGP");
    expect(msg).toContain("Please confirm room availability and booking conditions.");
  });

  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("SecretPass!2026");
    expect(verifyPassword("SecretPass!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("enforces role-based permissions strictly", () => {
    expect(hasPermission("super_admin", "users:manage")).toBe(true);
    expect(hasPermission("reception_staff", "bookings:confirm_deposit")).toBe(true);
    expect(hasPermission("reception_staff", "settings:manage")).toBe(false);
    expect(hasPermission("reception_staff", "users:manage")).toBe(false);
    expect(hasPermission("content_editor", "bookings:confirm_deposit")).toBe(false);
    expect(hasPermission("content_editor", "gallery:manage")).toBe(true);
  });
});

describe("Database Booking Request & Overbooking Protection", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "keylany-test-"));
  process.env.DB_DRIVER = "sqlite";
  process.env.SQLITE_PATH = path.join(tempDir, "test.db");

  afterAll(() => {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup lock on Windows
    }
  });

  it("keeps new WhatsApp requests unconfirmed and enforces deposit verification & inventory limits", async () => {
    const { createBookingRequest, updateBookingByStaff } = await import(
      "@/features/booking/service"
    );
    const { getRoomAvailabilityRange } = await import(
      "@/features/availability/service"
    );

    const req = await createBookingRequest({
      nationalityCategory: "egyptian",
      arrivalDate: "2026-11-28",
      departureDate: "2026-11-30",
      adults: 2,
      children: 0,
      roomsCount: 2,
      roomTypeId: "room_double",
      guestName: "Test Guest",
      guestPhone: "+201000000001",
      locale: "en",
    });

    // Pending request must NEVER auto-confirm or reduce availability
    expect(req.booking.status).toBe("new_request");
    expect(req.booking.estimatedTotal).toBe(2000 * 2);

    const beforeConfirm = await getRoomAvailabilityRange(
      "room_double",
      "2026-11-28",
      "2026-11-30"
    );
    expect(beforeConfirm.minAvailable).toBe(9);

    const staff = {
      id: "usr_reception",
      email: "reception@keylanyhotel.com",
      fullName: "Front Desk Reception",
      role: "reception_staff" as const,
      isActive: true,
      lastLoginAt: null,
      createdAt: "",
    };

    // Confirming without deposit verification must fail
    await expect(
      updateBookingByStaff(req.booking.id, staff, { status: "confirmed" })
    ).rejects.toThrow(/deposit/i);

    // Confirming with verified deposit reduces available inventory
    const confirmed = await updateBookingByStaff(req.booking.id, staff, {
      status: "confirmed",
      depositAmount: 1000,
      depositVerified: true,
    });
    expect(confirmed.status).toBe("confirmed");

    const afterConfirm = await getRoomAvailabilityRange(
      "room_double",
      "2026-11-28",
      "2026-11-30"
    );
    expect(afterConfirm.minAvailable).toBe(7);
  });
});

describe("Hotel Unit Distribution (25 Units / 69 Guests) & Smart Room Allocator", () => {
  it("matches the exact 25 units and 69 guests distribution", () => {
    const totalUnits = HOTEL_UNIT_DISTRIBUTION.reduce(
      (sum, u) => sum + u.unitCount,
      0
    );
    const totalCapacity = HOTEL_UNIT_DISTRIBUTION.reduce(
      (sum, u) => sum + u.unitCount * u.capacityPerUnit,
      0
    );
    expect(totalUnits).toBe(HOTEL_TOTAL_UNITS);
    expect(totalUnits).toBe(25);
    expect(totalCapacity).toBe(HOTEL_MAX_CAPACITY);
    expect(totalCapacity).toBe(69);
  });

  it("recommends the Septuple Suite for 7 guests in 1 unit with 0 unused beds", () => {
    const res = allocateRoomsForGuests(7);
    expect(res.ok).toBe(true);
    const optimal = res.plans.find((p) => p.id === "optimal");
    expect(optimal).toBeDefined();
    expect(optimal?.totalUnitsUsed).toBe(1);
    expect(optimal?.totalCapacityProvided).toBe(7);
    expect(optimal?.unusedBeds).toBe(0);
    expect(optimal?.lines[0].category.slug).toBe("septuple-suite");
  });

  it("allocates 12 guests cleanly into 2 units (Septuple 7 + Quintuple 5)", () => {
    const res = allocateRoomsForGuests(12);
    expect(res.ok).toBe(true);
    const optimal = res.plans.find((p) => p.id === "optimal");
    expect(optimal?.totalUnitsUsed).toBe(2);
    expect(optimal?.totalCapacityProvided).toBe(12);
    expect(optimal?.unusedBeds).toBe(0);
  });

  it("accommodates the full 69-guest maximum across all 25 units", () => {
    const res = allocateRoomsForGuests(69);
    expect(res.ok).toBe(true);
    expect(res.plans[0].totalUnitsUsed).toBe(25);
    expect(res.plans[0].totalCapacityProvided).toBe(69);
    expect(res.plans[0].unusedBeds).toBe(0);
  });

  it("rejects requests exceeding 69 guests or custom reception availability", () => {
    const overMax = allocateRoomsForGuests(70);
    expect(overMax.ok).toBe(false);
    expect(overMax.errorCode).toBe("EXCEEDS_HOTEL_MAX_CAPACITY");

    const customAvail = allocateRoomsForGuests(10, {
      unit_single: 0,
      unit_double: 1,
      unit_triple: 0,
      unit_quadruple_suite: 0,
      unit_quintuple_suite: 0,
      unit_septuple_suite: 0,
    });
    expect(customAvail.ok).toBe(false);
    expect(customAvail.errorCode).toBe("EXCEEDS_CURRENT_AVAILABILITY");
  });
});

describe("Website Health Center, Media Permissions & Visual CMS Versioning", () => {
  it("runs a full health scan and classifies missing/placeholder findings for approval", async () => {
    const { runWebsiteHealthScan, updateImprovementTask } = await import(
      "@/features/admin/health-service"
    );
    const adminStaff = {
      id: "usr_super_admin",
      email: "admin@keylanyhotel.com",
      fullName: "Keylany Super Admin",
      role: "super_admin" as const,
      isActive: true,
      lastLoginAt: null,
      createdAt: "",
    };

    const { report, tasks } = await runWebsiteHealthScan(adminStaff);
    expect(report.summary.databaseConnected).toBe(true);
    expect(report.summary.brokenInternalLinks).toHaveLength(0);
    expect(report.summary.missingTranslationKeys).toHaveLength(0);
    expect(tasks.length).toBeGreaterThan(0);

    await updateImprovementTask(tasks[0].id, adminStaff, {
      status: "approved",
      resolutionNotes: "Approved in automated test",
    });
  });

  it("blocks unapproved commercial images from being assigned as public room photos", async () => {
    const { createMediaAssetRecord, updateMediaAssetRecord } = await import(
      "@/features/admin/media-service"
    );
    const editor = {
      id: "usr_editor",
      email: "editor@keylanyhotel.com",
      fullName: "Content Editor",
      role: "content_editor" as const,
      isActive: true,
      lastLoginAt: null,
      createdAt: "",
    };

    const asset = await createMediaAssetRecord(
      {
        category: "double_room",
        roomTypeId: "room_double",
        imageUrl: "/images/rooms/room-placeholder.svg",
        title: { ar: "اختبار", en: "Test Photo", de: "", fr: "", zh: "" },
        alt: { ar: "اختبار", en: "Test Photo", de: "", fr: "", zh: "" },
        sourceType: "booking_export",
        permissionStatus: "pending_authorization",
      },
      editor
    );

    await expect(
      updateMediaAssetRecord(
        asset.id,
        { assignToRoomPrimary: true },
        editor
      )
    ).rejects.toThrow(/Unapproved images/i);
  });

  it("creates draft CMS versions, publishes, and supports rollback without affecting pricing", async () => {
    const {
      getPublishedSiteContent,
      publishSiteContentVersion,
      saveContentDraft,
    } = await import("@/features/admin/cms-service");
    const manager = {
      id: "usr_manager",
      email: "manager@keylanyhotel.com",
      fullName: "Manager",
      role: "manager" as const,
      isActive: true,
      lastLoginAt: null,
      createdAt: "",
    };

    const baseline = await getPublishedSiteContent();
    const draft = await saveContentDraft(
      "Winter Promo Draft",
      {
        ...baseline,
        heroTitle: {
          ...baseline.heroTitle,
          en: "Keylany Hotel Aswan — Winter Special",
        },
      },
      manager
    );
    expect(draft.status).toBe("draft");

    // Published content remains unchanged until published
    const stillBaseline = await getPublishedSiteContent();
    expect(stillBaseline.heroTitle.en).toBe(baseline.heroTitle.en);

    // Publish draft, then rollback to v1
    await publishSiteContentVersion(draft.id, manager);
    const updated = await getPublishedSiteContent();
    expect(updated.heroTitle.en).toBe("Keylany Hotel Aswan — Winter Special");

    await publishSiteContentVersion("ver_1", manager);
    const rolledBack = await getPublishedSiteContent();
    expect(rolledBack.heroTitle.en).toBe(baseline.heroTitle.en);
  });

  it("expands repeated positional parameters like $1 in SQLite queries (e.g., username/email login and search)", async () => {
    const { getDb } = await import("@/lib/db");
    const db = await getDb();
    const byFullName = await db.queryOne<{ id: string; full_name: string }>(
      "SELECT id, full_name FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(full_name) = LOWER($1)",
      ["ابوسندس"]
    );
    expect(byFullName?.id).toBe("usr_super_admin");
    expect(byFullName?.full_name).toBe("ابوسندس");
  });

  it("accepts all standard and mobile image formats while rejecting non-image files", async () => {
    const { resolveImageExtension } = await import("@/lib/image-upload");
    expect(resolveImageExtension("room.jpg", "image/jpeg")).toBe(".jpg");
    expect(resolveImageExtension("room.jfif", "image/jpeg")).toBe(".jfif");
    expect(resolveImageExtension("room.png", "image/png")).toBe(".png");
    expect(resolveImageExtension("room.webp", "image/webp")).toBe(".webp");
    expect(resolveImageExtension("room.avif", "image/avif")).toBe(".avif");
    expect(resolveImageExtension("iphone.HEIC", "application/octet-stream")).toBe(".heic");
    expect(resolveImageExtension("photo.heif", "")).toBe(".heif");
    expect(resolveImageExtension("scan.tiff", "image/tiff")).toBe(".tiff");
    expect(resolveImageExtension("banner.bmp", "image/bmp")).toBe(".bmp");
    expect(resolveImageExtension("anim.gif", "image/gif")).toBe(".gif");

    // Non-image files must remain blocked
    expect(resolveImageExtension("malware.exe", "application/x-msdownload")).toBeNull();
    expect(resolveImageExtension("payload.html", "text/html")).toBeNull();
    expect(resolveImageExtension("script.js", "application/javascript")).toBeNull();
  });

  it("supports Seven Persons Suite (1 unit, max 7 guests, overlap protection) and preserves existing rates", async () => {
    const { getRoomBySlug, getRoomById } = await import("@/features/rooms/service");
    const { createBookingRequest } = await import("@/features/booking/service");

    const suite = await getRoomBySlug("seven-persons-suite");
    expect(suite).not.toBeNull();
    expect(suite?.physicalInventory).toBe(1);
    expect(suite?.maxOccupancy).toBe(7);
    expect(suite?.names.ar).toContain("سويت عائلي سباعي");
    expect(suite?.names.en).toContain("Seven Persons Suite");

    // Existing room rates must remain unchanged
    const doubleRoom = await getRoomById("room_double");
    expect(doubleRoom?.defaultPriceEgp).toBe(1000);
    expect(doubleRoom?.defaultPriceUsd).toBe(30);

    // Reject booking > 1 unit for Seven Persons Suite
    await expect(
      createBookingRequest({
        nationalityCategory: "egyptian",
        arrivalDate: "2027-04-05",
        departureDate: "2027-04-07",
        adults: 7,
        children: 0,
        roomsCount: 2,
        roomTypeId: suite!.id,
        guestName: "Test Group",
        guestPhone: "+201000000111",
        locale: "ar",
      })
    ).rejects.toThrow();

    // First booking for 7 guests in 1 unit succeeds
    const created = await createBookingRequest({
      nationalityCategory: "egyptian",
      arrivalDate: "2027-04-10",
      departureDate: "2027-04-12",
      adults: 5,
      children: 2,
      roomsCount: 1,
      roomTypeId: suite!.id,
      guestName: "Family Group",
      guestPhone: "+201000000112",
      locale: "ar",
    });
    expect(created.booking.roomsCount).toBe(1);
    expect(created.booking.adults + created.booking.children).toBe(7);

    // Overlapping dates on the sole Seven Persons Suite must be rejected
    await expect(
      createBookingRequest({
        nationalityCategory: "egyptian",
        arrivalDate: "2027-04-11",
        departureDate: "2027-04-13",
        adults: 6,
        children: 0,
        roomsCount: 1,
        roomTypeId: suite!.id,
        guestName: "Overlapping Group",
        guestPhone: "+201000000113",
        locale: "en",
      })
    ).rejects.toThrow(/overlapping/i);
  });

  it("enforces Single Room married-couple single-bed occupancy rules", async () => {
    const { getRoomById } = await import("@/features/rooms/service");
    const { createBookingRequest } = await import("@/features/booking/service");

    const singleRoom = await getRoomById("room_single");
    expect(singleRoom).not.toBeNull();
    expect(singleRoom?.allowCoupleSharedBed).toBe(true);
    expect(singleRoom?.maxOccupancy).toBe(2);
    expect(singleRoom?.defaultPriceEgp).toBe(900);

    // 1 adult works without coupleSharedBed
    const solo = await createBookingRequest({
      nationalityCategory: "egyptian",
      arrivalDate: "2027-04-15",
      departureDate: "2027-04-16",
      adults: 1,
      children: 0,
      roomsCount: 1,
      roomTypeId: "room_single",
      guestName: "Solo Traveler",
      guestPhone: "+201000000114",
      locale: "ar",
    });
    expect(solo.booking.adults).toBe(1);

    // 2 adults WITHOUT coupleSharedBed confirmation must be rejected
    await expect(
      createBookingRequest({
        nationalityCategory: "egyptian",
        arrivalDate: "2027-04-17",
        departureDate: "2027-04-18",
        adults: 2,
        children: 0,
        coupleSharedBed: false,
        roomsCount: 1,
        roomTypeId: "room_single",
        guestName: "Two Friends",
        guestPhone: "+201000000115",
        locale: "en",
      })
    ).rejects.toThrow(/married couple/i);

    // 1 adult + 1 child (non-couple) must be rejected
    await expect(
      createBookingRequest({
        nationalityCategory: "egyptian",
        arrivalDate: "2027-04-17",
        departureDate: "2027-04-18",
        adults: 1,
        children: 1,
        coupleSharedBed: true,
        roomsCount: 1,
        roomTypeId: "room_single",
        guestName: "Adult With Child",
        guestPhone: "+201000000116",
        locale: "en",
      })
    ).rejects.toThrow(/does not allow/i);

    // 2 adults WITH coupleSharedBed=true succeeds and notes married couple in WhatsApp message
    const coupleBooking = await createBookingRequest({
      nationalityCategory: "egyptian",
      arrivalDate: "2027-04-19",
      departureDate: "2027-04-20",
      adults: 2,
      children: 0,
      coupleSharedBed: true,
      roomsCount: 1,
      roomTypeId: "room_single",
      guestName: "Married Couple",
      guestPhone: "+201000000117",
      locale: "en",
    });
    expect(coupleBooking.booking.coupleSharedBed).toBe(true);
    expect(coupleBooking.whatsappMessage).toContain("Married couple sharing 1 bed");
  });

  it("matches exact 25-unit DB inventory and allows creating & increasing room categories", async () => {
    const {
      deleteRoom,
      getRoomBySlug,
      listRooms,
      saveRoom,
      updateRoomInventory,
    } = await import("@/features/rooms/service");

    const initialRooms = await listRooms(false);
    const byId = Object.fromEntries(initialRooms.map((r) => [r.id, r]));
    expect(byId.room_single.physicalInventory).toBe(5);
    expect(byId.room_single.allowCoupleSharedBed).toBe(true);
    expect(byId.room_single.names.ar).toContain("غرفة لارج بيد");
    expect(byId.room_double.physicalInventory).toBe(9);
    expect(byId.room_triple.physicalInventory).toBe(7);
    expect(byId.room_quadruple.physicalInventory).toBe(2);
    expect(byId.room_family_suite.physicalInventory).toBe(1);
    expect(byId.room_seven_persons_suite.physicalInventory).toBe(1);
    expect(
      initialRooms.reduce((sum, r) => sum + r.physicalInventory, 0)
    ).toBe(25);

    const newRoomId = await saveRoom({
      slug: "vip-nile-suite",
      sortOrder: 7,
      isActive: true,
      physicalInventory: 2,
      maxAdults: 4,
      maxChildren: 1,
      maxOccupancy: 4,
      allowCoupleSharedBed: false,
      sizeSqm: 50,
      names: { ar: "جناح النيل VIP", en: "VIP Nile Suite", de: "VIP Nil-Suite", fr: "Suite VIP Nil", zh: "VIP尼罗河套房" },
      shortDescriptions: { ar: "جناح جديد", en: "New suite", de: "", fr: "", zh: "" },
      descriptions: { ar: "جناح جديد بإطلالة مميزة", en: "Newly added VIP suite", de: "", fr: "", zh: "" },
      bedConfigs: { ar: "2 سرير كبير", en: "2 Large Beds", de: "", fr: "", zh: "" },
      facilities: ["free_wifi", "air_conditioning"],
      defaultPriceEgp: 3200,
      defaultPriceUsd: 65,
    });

    const created = await getRoomBySlug("vip-nile-suite");
    expect(created).not.toBeNull();
    expect(created?.physicalInventory).toBe(2);

    // Increase inventory for the new room type
    const updatedCount = await updateRoomInventory(newRoomId, 4);
    expect(updatedCount).toBe(4);

    // Duplicate slug on create must fail cleanly
    await expect(
      saveRoom({
        slug: "vip-nile-suite",
        sortOrder: 8,
        isActive: true,
        physicalInventory: 1,
        maxAdults: 2,
        maxChildren: 0,
        maxOccupancy: 2,
        sizeSqm: 20,
        names: { ar: "مكرر", en: "Duplicate", de: "", fr: "", zh: "" },
        shortDescriptions: { ar: "مكرر", en: "Duplicate", de: "", fr: "", zh: "" },
        descriptions: { ar: "مكرر", en: "Duplicate", de: "", fr: "", zh: "" },
        bedConfigs: { ar: "1 سرير", en: "1 Bed", de: "", fr: "", zh: "" },
        facilities: [],
        defaultPriceEgp: 1000,
        defaultPriceUsd: 25,
      })
    ).rejects.toThrow(/already exists/i);

    await deleteRoom(newRoomId);
  });

  it("enforces strict max occupancy on all 6 room categories and supports per-room image gallery ordering/primary/delete", async () => {
    const { createBookingRequest } = await import("@/features/booking/service");
    const {
      addRoomImage,
      deleteRoomImage,
      getRoomById,
      updateRoomImagesOrder,
    } = await import("@/features/rooms/service");

    const capacityExpectations: Array<[string, number]> = [
      ["room_double", 2],
      ["room_triple", 3],
      ["room_quadruple", 4],
      ["room_family_suite", 5],
      ["room_seven_persons_suite", 7],
    ];

    for (const [roomId, maxCap] of capacityExpectations) {
      const room = await getRoomById(roomId);
      expect(room?.maxOccupancy).toBe(maxCap);
      await expect(
        createBookingRequest({
          nationalityCategory: "egyptian",
          arrivalDate: "2027-04-21",
          departureDate: "2027-04-22",
          adults: maxCap + 1,
          children: 0,
          roomsCount: 1,
          roomTypeId: roomId,
          guestName: "Over Capacity Guest",
          guestPhone: "+201000000199",
          locale: "en",
        })
      ).rejects.toThrow(/maximum capacity|occupancy/i);
    }

    // Room images upload, set primary, reorder, and delete lifecycle
    const img1 = await addRoomImage({
      roomTypeId: "room_double",
      imageUrl: "/images/uploads/rooms/test-1.jpg",
      alt: { ar: "صورة 1", en: "Photo 1", de: "", fr: "", zh: "" },
      isPrimary: false,
      isPlaceholder: false,
    });
    const img2 = await addRoomImage({
      roomTypeId: "room_double",
      imageUrl: "/images/uploads/rooms/test-2.jpg",
      alt: { ar: "صورة 2", en: "Photo 2", de: "", fr: "", zh: "" },
      isPrimary: false,
      isPlaceholder: false,
    });

    const doubleBefore = await getRoomById("room_double");
    const existingIds = (doubleBefore?.images ?? []).map((i) => i.id);
    const reorderedIds = [
      img2,
      img1,
      ...existingIds.filter((id) => id !== img1 && id !== img2),
    ];

    await updateRoomImagesOrder("room_double", reorderedIds, img2);
    const doubleAfter = await getRoomById("room_double");
    expect(doubleAfter?.images[0]?.id).toBe(img2);
    expect(doubleAfter?.images[0]?.isPrimary).toBe(true);

    await deleteRoomImage(img1);
    await deleteRoomImage(img2);
    const doubleCleaned = await getRoomById("room_double");
    expect(doubleCleaned?.images.some((i) => i.id === img1 || i.id === img2)).toBe(false);
  });

  it("enforces expanded 8 staff roles, customPermissions, and HMS booking status lifecycle with locked rate snapshot", async () => {
    const { hasStaffPermission } = await import("@/lib/permissions");
    const { createBookingRequest, updateBookingByStaff } = await import(
      "@/features/booking/service"
    );

    const marketingStaff = {
      id: "usr_mkt_test",
      email: "mkt@keylanyhotel.com",
      fullName: "Marketing Test",
      role: "marketing_staff" as const,
      isActive: true,
      customPermissions: null,
      lastLoginAt: null,
      createdAt: "",
    };
    expect(hasStaffPermission(marketingStaff, "seo:manage")).toBe(true);
    expect(hasStaffPermission(marketingStaff, "bookings:confirm_deposit")).toBe(false);

    const customStaff = {
      ...marketingStaff,
      customPermissions: ["seo:manage", "bookings:confirm_deposit"],
    };
    expect(hasStaffPermission(customStaff, "bookings:confirm_deposit")).toBe(true);

    const manager = {
      ...marketingStaff,
      id: "usr_manager",
      role: "manager" as const,
    };

    const created = await createBookingRequest({
      nationalityCategory: "international",
      arrivalDate: "2027-06-05",
      departureDate: "2027-06-08",
      adults: 2,
      children: 0,
      roomsCount: 1,
      roomTypeId: "room_double",
      guestName: "Lifecycle Guest",
      guestPhone: "+201124809095",
      locale: "en",
    });

    const originalTotal = created.booking.estimatedTotal;

    const confirmed = await updateBookingByStaff(created.booking.id, manager, {
      status: "confirmed",
      depositAmount: 30,
      depositVerified: true,
      paymentReference: "INSTAPAY-9988",
    });
    expect(confirmed.status).toBe("confirmed");
    expect(confirmed.remainingAmount).toBe(Math.max(0, originalTotal - 30));

    const checkedIn = await updateBookingByStaff(created.booking.id, manager, {
      status: "checked_in",
    });
    expect(checkedIn.status).toBe("checked_in");
    expect(checkedIn.estimatedTotal).toBe(originalTotal);

    const checkedOut = await updateBookingByStaff(created.booking.id, manager, {
      status: "checked_out",
    });
    expect(checkedOut.status).toBe("checked_out");
  });

  it("supports Tour/Transfer requests, seasonal overlap protection, SEO overrides/redirects/reviews & analytics reporting", async () => {
    const {
      createTourBookingRequest,
      listTours,
      listTourBookingRequests,
    } = await import("@/features/tours/service");
    const { createOrUpdateSeason } = await import("@/features/pricing/service");
    const {
      deleteGuestReview,
      deleteSeoRedirect,
      getSeoOverride,
      listGuestReviews,
      listSeoRedirects,
      runSeoAudit,
      saveGuestReview,
      saveSeoOverride,
      saveSeoRedirect,
    } = await import("@/features/admin/seo-service");
    const { getHotelAnalyticsReport } = await import(
      "@/features/admin/reports-service"
    );

    const tours = await listTours(true);
    expect(tours.length).toBeGreaterThan(0);
    const firstTour = tours[0];

    const tourReq = await createTourBookingRequest({
      requestType: firstTour.category,
      tourId: firstTour.id,
      tourTitleSnapshot: firstTour.titles.en,
      guestName: "Tour Tester",
      guestPhone: "+201124809095",
      serviceDate: "2027-07-01",
      guestsCount: 2,
      isPrivate: false,
      pickupLocation: "Keylany Hotel Aswan",
      destination: firstTour.titles.en,
    });
    expect(tourReq.request.referenceCode).toMatch(/^KHT-/);
    const allReqs = await listTourBookingRequests();
    expect(allReqs.some((r) => r.id === tourReq.request.id)).toBe(true);

    // Reject tour request exceeding max guests
    await expect(
      createTourBookingRequest({
        requestType: firstTour.category,
        tourId: firstTour.id,
        tourTitleSnapshot: firstTour.titles.en,
        guestName: "Too Many Guests",
        guestPhone: "+201124809095",
        serviceDate: "2027-07-02",
        guestsCount: (firstTour.maxGuests ?? 12) + 5,
        isPrivate: false,
      })
    ).rejects.toThrow(/exceed maximum limit/i);

    // Reject overlapping active season at equal priority
    await expect(
      createOrUpdateSeason({
        name: "Overlapping Winter Test",
        startDate: "2026-12-01",
        endDate: "2026-12-15",
        priority: 10,
        isActive: true,
        prices: [{ roomTypeId: "room_double", priceEgp: 1100, priceUsd: 32 }],
      })
    ).rejects.toThrow(/overlap/i);

    // SEO Override, Redirect, Review & Reports verification
    await saveSeoOverride(
      {
        pageKey: "/tours",
        canonicalUrl: "/tours",
        robotsIndex: true,
        title: { ar: "رحلات أسوان", en: "Aswan Tours", de: "", fr: "", zh: "" },
        description: { ar: "رحلات معبد فيلة وأبو سمبل", en: "Philae & Abu Simbel Tours", de: "", fr: "", zh: "" },
        keywords: { ar: "رحلات أسوان", en: "Aswan tours", de: "", fr: "", zh: "" },
      },
      "usr_super_admin"
    );
    const savedSeo = await getSeoOverride("/tours");
    expect(savedSeo?.title.en).toBe("Aswan Tours");

    const redId = await saveSeoRedirect({
      sourcePath: "/old-rooms-test",
      targetPath: "/rooms",
      statusCode: 301,
    });
    const redirects = await listSeoRedirects();
    expect(redirects.some((r) => r.id === redId)).toBe(true);
    await deleteSeoRedirect(redId);

    const revId = await saveGuestReview({
      guestName: "Karim A.",
      guestCountry: "Egypt",
      rating: 5,
      comment: { ar: "موقع ممتاز في وسط أسوان", en: "Great Downtown Aswan stay", de: "", fr: "", zh: "" },
      roomSlug: "double-room",
      stayDate: "2026-11",
      isFeatured: true,
      isActive: true,
    });
    const reviews = await listGuestReviews(true);
    expect(reviews.some((r) => r.id === revId)).toBe(true);
    await deleteGuestReview(revId);

    const seoAudit = await runSeoAudit();
    expect(seoAudit.totalPagesTracked).toBeGreaterThanOrEqual(10);

    const analytics = await getHotelAnalyticsReport("all");
    expect(analytics.totalPhysicalRooms).toBe(25);
    expect(analytics.totalBookings).toBeGreaterThan(0);
  });
});
