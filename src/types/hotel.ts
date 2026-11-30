export type Locale =
  | "ar"
  | "en"
  | "it"
  | "es"
  | "fr"
  | "de"
  | "ru"
  | "zh"
  | "ja";

export const SUPPORTED_LOCALES: Locale[] = [
  "ar",
  "en",
  "it",
  "es",
  "fr",
  "de",
  "ru",
  "zh",
  "ja",
];

export type LocalizedText = {
  ar: string;
  en: string;
  it?: string;
  es?: string;
  fr?: string;
  de?: string;
  ru?: string;
  zh?: string;
  ja?: string;
};

export type NationalityCategory = "egyptian" | "international";
export type Currency = "EGP" | "USD";

export type UserRole =
  | "super_admin"
  | "manager"
  | "reception_staff"
  | "reservations_staff"
  | "accounting_staff"
  | "marketing_staff"
  | "maintenance_staff"
  | "content_editor";

export const ALL_USER_ROLES: UserRole[] = [
  "super_admin",
  "manager",
  "reception_staff",
  "reservations_staff",
  "accounting_staff",
  "marketing_staff",
  "maintenance_staff",
  "content_editor",
];

export type BookingStatus =
  | "new_request"
  | "under_review"
  | "available"
  | "awaiting_deposit"
  | "deposit_received"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled"
  | "rejected"
  | "completed";

export const BOOKING_STATUSES: BookingStatus[] = [
  "new_request",
  "under_review",
  "available",
  "awaiting_deposit",
  "deposit_received",
  "confirmed",
  "checked_in",
  "checked_out",
  "cancelled",
  "rejected",
  "completed",
];

export interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  customPermissions?: string[] | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface RoomImage {
  id: string;
  roomTypeId: string;
  imageUrl: string;
  alt: LocalizedText;
  isPrimary: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
}

export interface RoomType {
  id: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  physicalInventory: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  allowCoupleSharedBed: boolean;
  sizeSqm: number | null;
  names: LocalizedText;
  shortDescriptions: LocalizedText;
  descriptions: LocalizedText;
  bedConfigs: LocalizedText;
  facilities: string[];
  defaultPriceEgp: number;
  defaultPriceUsd: number;
  groupDiscountPct?: number;
  extraGuestFeeEgp?: number;
  extraGuestFeeUsd?: number;
  images: RoomImage[];
}

export interface PricingSeason {
  id: string;
  name: string;
  names: LocalizedText;
  startDate: string;
  endDate: string;
  priority: number;
  isActive: boolean;
  notes: string | null;
  prices: SeasonalRoomPrice[];
}

export interface SeasonalRoomPrice {
  id: string;
  seasonId: string;
  roomTypeId: string;
  priceEgp: number;
  priceUsd: number;
}

export interface NightlyRateItem {
  date: string;
  seasonId: string | null;
  seasonName: string;
  unitPrice: number;
  currency: Currency;
  source: "season" | "default";
}

export interface PriceCalculationResult {
  roomTypeId: string;
  nationality: NationalityCategory;
  currency: Currency;
  arrivalDate: string;
  departureDate: string;
  nights: number;
  roomsCount: number;
  nightlyRates: NightlyRateItem[];
  averageNightlyRate: number;
  subtotalPerRoom: number;
  estimatedTotal: number;
  pricingRuleApplied?: "large_bed_1_guest" | "large_bed_2_guests_double_rate";
}

export interface BookingRequest {
  id: string;
  referenceCode: string;
  nationalityCategory: NationalityCategory;
  currency: Currency;
  arrivalDate: string;
  departureDate: string;
  nights: number;
  adults: number;
  children: number;
  coupleSharedBed?: boolean;
  roomsCount: number;
  roomTypeId: string;
  roomNameSnapshot: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  guestNotes: string | null;
  locale: Locale;
  nightlyBreakdown: NightlyRateItem[];
  averageNightlyRate: number;
  estimatedTotal: number;
  status: BookingStatus;
  depositAmount: number;
  depositCurrency: Currency | null;
  depositVerified: boolean;
  depositVerifiedAt: string | null;
  remainingAmount?: number;
  paymentReference?: string | null;
  transferReceiptUrl?: string | null;
  assignedStaffId: string | null;
  assignedStaffName?: string | null;
  internalNotes: string | null;
  whatsappSentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoomInventoryBlock {
  id: string;
  roomTypeId: string;
  roomName?: string;
  startDate: string;
  endDate: string;
  blockedRooms: number;
  reason: string;
  createdBy: string | null;
  createdAt: string;
}

export interface TourItem {
  id: string;
  slug: string;
  category: "sightseeing" | "transfer";
  titles: LocalizedText;
  descriptions: LocalizedText;
  notes: LocalizedText;
  price: number;
  privatePrice?: number | null;
  currency: Currency;
  pricingUnit: LocalizedText;
  duration?: LocalizedText;
  departureTime?: string | null;
  maxGuests?: number;
  availableSeats?: number;
  includes?: LocalizedText;
  excludes?: LocalizedText;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export interface TourBookingRequest {
  id: string;
  referenceCode: string;
  requestType: "sightseeing" | "transfer";
  tourId: string | null;
  tourTitleSnapshot: string;
  linkedBookingRef: string | null;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  serviceDate: string;
  guestsCount: number;
  isPrivate: boolean;
  pickupLocation: string | null;
  destination: string | null;
  vehicleType: string | null;
  estimatedTotal: number;
  currency: Currency;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes: string | null;
  createdAt: string;
}

export interface SeoOverride {
  pageKey: string;
  canonicalUrl: string | null;
  robotsIndex: boolean;
  title: LocalizedText;
  description: LocalizedText;
  keywords: LocalizedText;
  ogImage: string | null;
  updatedAt: string;
}

export interface SeoRedirect {
  id: string;
  sourcePath: string;
  targetPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
  createdAt: string;
}

export interface GuestReview {
  id: string;
  guestName: string;
  guestCountry: string;
  rating: number;
  comment: LocalizedText;
  roomSlug: string | null;
  stayDate: string | null;
  isFeatured: boolean;
  isActive: boolean;
}

export interface AnalyticsIntegrationSettings {
  ga4MeasurementId: string;
  gscVerificationToken: string;
  gscSiteUrl: string;
  gbpUrl: string;
}

export interface GalleryImage {
  id: string;
  category: "hotel" | "rooms" | "gallery" | "tours" | "branding";
  imageUrl: string;
  title: LocalizedText;
  alt: LocalizedText;
  isPlaceholder: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  questions: LocalizedText;
  answers: LocalizedText;
  isActive: boolean;
  sortOrder: number;
}

export interface HotelProfileSettings {
  name: string;
  arabicName: string;
  phone: string;
  whatsappNumber: string;
  whatsappUrl: string;
  mapsUrl: string;
  latitude?: number;
  longitude?: number;
  addressEn: string;
  addressAr: string;
  checkIn: string;
  checkOut: string;
  email: string;
  heroTitle?: LocalizedText;
  heroSubtitle?: LocalizedText;
  promotionBanner?: LocalizedText;
  promotionActive?: boolean;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  bookingComUrl?: string;
  landline?: string;
}

export type AttractionCategory =
  | "monuments"
  | "islands_nature"
  | "nubian_heritage"
  | "markets_leisure"
  | "transport";

export interface AswanAttraction {
  id: string;
  slug: string;
  category: AttractionCategory;
  showInNearby: boolean;
  showInAttractions: boolean;
  names: LocalizedText;
  shortDescriptions: LocalizedText;
  descriptions: LocalizedText;
  altTexts: LocalizedText;
  distanceLabel: string;
  distanceKm: number;
  isIndicative: boolean;
  walkTime?: LocalizedText | null;
  driveTime?: LocalizedText | null;
  transportMode: LocalizedText;
  latitude: number;
  longitude: number;
  mapsUrl: string;
  imageUrl: string;
  gallery: string[];
  linkedTourSlugs: string[];
  isActive: boolean;
  sortOrder: number;
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export type MediaAssetCategory =
  | "single_room"
  | "double_room"
  | "triple_room"
  | "quadruple_room"
  | "five_person_suite"
  | "private_bathrooms"
  | "reception"
  | "facilities"
  | "general_gallery"
  | "tours"
  | "branding";

export type MediaSourceType =
  | "owner_upload"
  | "booking_export"
  | "placeholder"
  | "other_authorized";

export type MediaPermissionStatus =
  | "approved"
  | "pending_authorization"
  | "unapproved"
  | "rejected";

export interface MediaAsset {
  id: string;
  category: MediaAssetCategory;
  roomTypeId: string | null;
  imageUrl: string;
  title: LocalizedText;
  alt: LocalizedText;
  caption?: LocalizedText;
  keywords?: LocalizedText;
  seoFilename?: string | null;
  language?: string | null;
  sourceType: MediaSourceType;
  sourceUrl: string | null;
  width: number | null;
  height: number | null;
  fileSizeBytes: number | null;
  mimeType: string | null;
  permissionStatus: MediaPermissionStatus;
  isPlaceholder: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export type ContentVersionStatus = "draft" | "published" | "archived";

export interface VisualSiteContent {
  heroEyebrow: LocalizedText;
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  aboutStory: LocalizedText;
  servicesIntro: LocalizedText;
  promotionalBanner: LocalizedText;
  promotionalActive: boolean;
  contactPhone: string;
  contactEmail: string;
  heroImageUrl: string;
}

export interface SiteContentVersion {
  id: string;
  versionNumber: number;
  label: string;
  status: ContentVersionStatus;
  content: VisualSiteContent;
  createdBy: string | null;
  approvedBy: string | null;
  publishedAt: string | null;
  createdAt: string;
}

export type IssueSeverity = "critical" | "high" | "medium" | "low";
export type ImprovementStatus =
  | "pending_approval"
  | "approved"
  | "implemented"
  | "verified"
  | "rejected";

export interface ImprovementTask {
  id: string;
  scanId: string;
  category: string;
  severity: IssueSeverity;
  title: string;
  description: string;
  recommendation: string;
  status: ImprovementStatus;
  approvedBy: string | null;
  resolutionNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HealthScanSummary {
  databaseConnected: boolean;
  databaseDriver: string;
  totalRoutesChecked: number;
  brokenInternalLinks: string[];
  missingPublicAssets: string[];
  placeholderImageCount: number;
  unapprovedMediaCount: number;
  missingTranslationKeys: string[];
  seoIssues: string[];
  securityAlerts: string[];
  performanceNotes: string[];
}

export interface HealthScanReport {
  id: string;
  overallScore: number;
  summary: HealthScanSummary;
  createdAt: string;
}
