"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  BedDouble,
  CalendarDays,
  ClipboardList,
  Compass,
  ExternalLink,
  Globe,
  Images,
  LayoutTemplate,
  LogOut,
  Search,
  Shield,
} from "lucide-react";
import { AvailabilityTab } from "@/components/admin/AvailabilityTab";
import { BookingsTab } from "@/components/admin/BookingsTab";
import { HealthImprovementTab } from "@/components/admin/HealthImprovementTab";
import { MediaImportTab } from "@/components/admin/MediaImportTab";
import { RoomsPricingTab } from "@/components/admin/RoomsPricingTab";
import { ToursContentTab } from "@/components/admin/ToursContentTab";
import { UsersAuditTab } from "@/components/admin/UsersAuditTab";
import { VisualEditorTab } from "@/components/admin/VisualEditorTab";
import { SeoManagerTab } from "@/components/admin/SeoManagerTab";
import { ReportsTab } from "@/components/admin/ReportsTab";
import { hasStaffPermission } from "@/lib/permissions";
import { Badge } from "@/components/ui/primitives";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import type {
  BookingRequest,
  FaqItem,
  GalleryImage,
  HealthScanReport,
  HotelProfileSettings,
  ImprovementTask,
  MediaAsset,
  PricingSeason,
  RoomType,
  SiteContentVersion,
  StaffUser,
  TourItem,
} from "@/types/hotel";

type TabKey =
  | "bookings"
  | "rooms"
  | "availability"
  | "media"
  | "visual_cms"
  | "seo"
  | "reports"
  | "health"
  | "tours"
  | "users";

export function AdminDashboardShell({
  initialLang = "en",
  staff,
  stats,
  bookings,
  rooms,
  seasons,
  tours,
  gallery,
  faqs,
  profile,
  mediaAssets,
  contentVersions,
  healthReport,
  improvementTasks,
}: {
  initialLang?: AdminLang;
  staff: StaffUser;
  stats: {
    newRequests: number;
    pendingReview: number;
    confirmedCount: number;
    upcomingArrivals: number;
    upcomingDepartures: number;
    totalPhysicalRooms: number;
    occupiedTonight: number;
  };
  bookings: BookingRequest[];
  rooms: RoomType[];
  seasons: PricingSeason[];
  tours: TourItem[];
  gallery: GalleryImage[];
  faqs: FaqItem[];
  profile: HotelProfileSettings;
  mediaAssets: MediaAsset[];
  contentVersions: SiteContentVersion[];
  healthReport: HealthScanReport | null;
  improvementTasks: ImprovementTask[];
}) {
  const router = useRouter();
  const canBookings = hasStaffPermission(staff, "bookings:view");
  const canRooms = hasStaffPermission(staff, "rooms:view");
  const canInventory = hasStaffPermission(staff, "inventory:view");
  const canMedia = hasStaffPermission(staff, "gallery:manage");
  const canVisualCms = hasStaffPermission(staff, "content:manage");
  const canSeo = hasStaffPermission(staff, "seo:manage");
  const canReports = hasStaffPermission(staff, "reports:view");
  const canHealth = hasStaffPermission(staff, "health:view");
  const canToursOrContent =
    hasStaffPermission(staff, "tours:manage") ||
    hasStaffPermission(staff, "gallery:manage") ||
    hasStaffPermission(staff, "content:manage") ||
    hasStaffPermission(staff, "settings:manage");
  const canUsersOrAudit =
    hasStaffPermission(staff, "users:manage") ||
    hasStaffPermission(staff, "audit:view");

  const defaultTab: TabKey = canBookings
    ? "bookings"
    : canSeo
      ? "seo"
      : canReports
        ? "reports"
        : canToursOrContent
          ? "tours"
          : "rooms";

  const [activeTab, setActiveTab] = useState<TabKey>(defaultTab);
  const [lang, setLang] = useState<AdminLang>(initialLang);
  const t = ADMIN_I18N[lang];

  async function toggleLang() {
    const next: AdminLang = lang === "ar" ? "en" : "ar";
    setLang(next);
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    }).catch(() => {});
    router.refresh();
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div dir={t.dir} className="min-h-screen bg-sand-50">
      <header className="border-b border-navy-800 bg-navy-900 text-white">
        <div className="container-hotel flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="KEYLANY HOTEL ASWAN Logo"
              data-testid="admin-header-logo"
              className="h-12 w-12 rounded-xl bg-white/95 p-1 object-contain shadow-sm"
            />
            <div className="hidden sm:block leading-tight">
              <span className="block font-serif text-sm font-bold tracking-wide text-white">
                KEYLANY HOTEL ASWAN
              </span>
              <span className="block text-[10px] text-gold-300">
                {lang === "ar" ? "بوابة الإدارة" : "Management Portal"}
              </span>
            </div>
            <Badge variant="gold">{t.roles[staff.role]}</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="text-sand-200">{staff.fullName}</span>
            <button
              type="button"
              onClick={toggleLang}
              data-testid="admin-lang-toggle"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold-400/50 bg-navy-800 px-3 py-1.5 font-semibold text-gold-200 hover:bg-navy-700"
            >
              <Globe className="h-3.5 w-3.5" />
              {t.switchToLabel}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 hover:bg-white/10"
            >
              {t.header.publicSite} <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg bg-gold-500 px-3 py-1.5 font-semibold text-navy-950 hover:bg-gold-400"
            >
              <LogOut className="h-3.5 w-3.5" /> {t.header.signOut}
            </button>
          </div>
        </div>
      </header>

      <div className="container-hotel py-8 space-y-8">
        {/* KPI Overview */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{t.kpis.newRequests}</div>
            <div className="mt-1 text-2xl font-bold text-amber-700">
              {stats.newRequests}
            </div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{t.kpis.pendingReview}</div>
            <div className="mt-1 text-2xl font-bold text-navy-900">
              {stats.pendingReview}
            </div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{t.kpis.confirmedStays}</div>
            <div className="mt-1 text-2xl font-bold text-emerald-700">
              {stats.confirmedCount}
            </div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{t.kpis.arrivals7d}</div>
            <div className="mt-1 text-2xl font-bold text-navy-900">
              {stats.upcomingArrivals}
            </div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{t.kpis.departures7d}</div>
            <div className="mt-1 text-2xl font-bold text-navy-900">
              {stats.upcomingDepartures}
            </div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{t.kpis.occupiedTonight}</div>
            <div className="mt-1 text-2xl font-bold text-navy-900">
              {stats.occupiedTonight} / {stats.totalPhysicalRooms}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-3">
          {canBookings && (
            <button
              type="button"
              onClick={() => setActiveTab("bookings")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "bookings"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <ClipboardList className="h-4 w-4" /> {t.tabs.bookings}
            </button>
          )}
          {canRooms && (
            <button
              type="button"
              onClick={() => setActiveTab("rooms")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "rooms"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <BedDouble className="h-4 w-4" /> {t.tabs.rooms}
            </button>
          )}
          {canInventory && (
            <button
              type="button"
              onClick={() => setActiveTab("availability")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "availability"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <CalendarDays className="h-4 w-4" /> {t.tabs.availability}
            </button>
          )}
          {canMedia && (
            <button
              type="button"
              onClick={() => setActiveTab("media")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "media"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <Images className="h-4 w-4" /> {t.tabs.media}
            </button>
          )}
          {canVisualCms && (
            <button
              type="button"
              onClick={() => setActiveTab("visual_cms")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "visual_cms"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <LayoutTemplate className="h-4 w-4" /> {t.tabs.visual_cms}
            </button>
          )}
          {canSeo && (
            <button
              type="button"
              onClick={() => setActiveTab("seo")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "seo"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <Search className="h-4 w-4" /> {t.tabs.seo}
            </button>
          )}
          {canReports && (
            <button
              type="button"
              onClick={() => setActiveTab("reports")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "reports"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <BarChart3 className="h-4 w-4" /> {t.tabs.reports}
            </button>
          )}
          {canHealth && (
            <button
              type="button"
              onClick={() => setActiveTab("health")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "health"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <Activity className="h-4 w-4" /> {t.tabs.health}
            </button>
          )}
          {canToursOrContent && (
            <button
              type="button"
              onClick={() => setActiveTab("tours")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "tours"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <Compass className="h-4 w-4" /> {t.tabs.tours}
            </button>
          )}
          {canUsersOrAudit && (
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "users"
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-900 border border-sand-200 hover:bg-sand-100"
              }`}
            >
              <Shield className="h-4 w-4" /> {t.tabs.users}
            </button>
          )}
        </div>

        {/* Tab Body */}
        {activeTab === "bookings" && canBookings && (
          <BookingsTab
            initialBookings={bookings}
            canConfirmDeposit={hasStaffPermission(staff, "bookings:confirm_deposit")}
            lang={lang}
            onUpdated={() => router.refresh()}
          />
        )}

        {activeTab === "rooms" && canRooms && (
          <RoomsPricingTab
            initialRooms={rooms}
            initialSeasons={seasons}
            canEditRooms={hasStaffPermission(staff, "rooms:manage")}
            canEditPricing={hasStaffPermission(staff, "pricing:manage")}
            lang={lang}
            onChanged={() => router.refresh()}
          />
        )}

        {activeTab === "availability" && canInventory && (
          <AvailabilityTab
            rooms={rooms}
            canManage={hasStaffPermission(staff, "inventory:manage")}
            lang={lang}
          />
        )}

        {activeTab === "media" && canMedia && (
          <MediaImportTab
            initialAssets={mediaAssets}
            rooms={rooms}
            lang={lang}
            onChanged={() => router.refresh()}
          />
        )}

        {activeTab === "visual_cms" && canVisualCms && (
          <VisualEditorTab
            initialVersions={contentVersions}
            canPublish={hasStaffPermission(staff, "content:publish")}
            lang={lang}
            onPublished={() => router.refresh()}
          />
        )}

        {activeTab === "seo" && canSeo && <SeoManagerTab lang={lang} />}

        {activeTab === "reports" && canReports && <ReportsTab lang={lang} />}

        {activeTab === "health" && canHealth && (
          <HealthImprovementTab
            initialReport={healthReport}
            initialTasks={improvementTasks}
            canApprove={hasStaffPermission(staff, "health:approve")}
            canBackup={hasStaffPermission(staff, "settings:manage")}
            lang={lang}
          />
        )}

        {activeTab === "tours" && canToursOrContent && (
          <ToursContentTab
            initialTours={tours}
            initialGallery={gallery}
            initialFaqs={faqs}
            initialProfile={profile}
            canEditTours={hasStaffPermission(staff, "tours:manage")}
            canEditGallery={hasStaffPermission(staff, "gallery:manage")}
            canEditContent={hasStaffPermission(staff, "content:manage")}
            canEditSettings={hasStaffPermission(staff, "settings:manage")}
            lang={lang}
            onChanged={() => router.refresh()}
          />
        )}

        {activeTab === "users" && canUsersOrAudit && (
          <UsersAuditTab
            canManageUsers={hasStaffPermission(staff, "users:manage")}
            canViewAudit={hasStaffPermission(staff, "audit:view")}
            lang={lang}
          />
        )}
      </div>
    </div>
  );
}
