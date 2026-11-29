import type { Metadata } from "next";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { listSiteContentVersions } from "@/features/admin/cms-service";
import {
  getDashboardOverviewStats,
  getHotelProfile,
  listFaqs,
  listGalleryImages,
} from "@/features/admin/content-service";
import {
  getLatestHealthScan,
  listImprovementTasks,
} from "@/features/admin/health-service";
import { listMediaAssets } from "@/features/admin/media-service";
import { listBookings } from "@/features/booking/service";
import { listPricingSeasons } from "@/features/pricing/service";
import { listRooms } from "@/features/rooms/service";
import { listTours } from "@/features/tours/service";
import { getAdminLang } from "@/features/admin/admin-i18n";
import { getServerLocale } from "@/features/localization/server";
import { getCurrentStaff } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [staff, locale] = await Promise.all([
    getCurrentStaff(),
    getServerLocale(),
  ]);
  const adminLang = getAdminLang(locale);

  if (!staff) {
    return <AdminLoginForm initialLang={adminLang} />;
  }

  const [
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
  ] = await Promise.all([
    getDashboardOverviewStats(),
    hasPermission(staff.role, "bookings:view")
      ? listBookings({ status: "all" })
      : Promise.resolve([]),
    listRooms(false),
    hasPermission(staff.role, "pricing:view")
      ? listPricingSeasons(false)
      : Promise.resolve([]),
    listTours(false),
    listGalleryImages(false),
    listFaqs(false),
    getHotelProfile(),
    hasPermission(staff.role, "gallery:manage")
      ? listMediaAssets()
      : Promise.resolve([]),
    hasPermission(staff.role, "content:manage")
      ? listSiteContentVersions()
      : Promise.resolve([]),
    hasPermission(staff.role, "health:view")
      ? getLatestHealthScan()
      : Promise.resolve(null),
    hasPermission(staff.role, "health:view")
      ? listImprovementTasks()
      : Promise.resolve([]),
  ]);

  return (
    <AdminDashboardShell
      initialLang={adminLang}
      staff={staff}
      stats={stats}
      bookings={bookings}
      rooms={rooms}
      seasons={seasons}
      tours={tours}
      gallery={gallery}
      faqs={faqs}
      profile={profile}
      mediaAssets={mediaAssets}
      contentVersions={contentVersions}
      healthReport={healthReport}
      improvementTasks={improvementTasks}
    />
  );
}
