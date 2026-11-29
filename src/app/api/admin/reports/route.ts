import { NextResponse } from "next/server";
import {
  getHotelAnalyticsReport,
  type ReportPeriod,
} from "@/features/admin/reports-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireStaffPermission("reports:view");
    const url = new URL(request.url);
    const rawPeriod = (url.searchParams.get("period") || "all") as ReportPeriod;
    const period: ReportPeriod = ["daily", "monthly", "yearly", "all"].includes(
      rawPeriod
    )
      ? rawPeriod
      : "all";
    const report = await getHotelAnalyticsReport(period);

    if (url.searchParams.get("format") === "csv") {
      const lines = [
        ["Metric", "Value"],
        ["Period", report.dateFilterLabel],
        ["Total Bookings", String(report.totalBookings)],
        ["Confirmed Bookings", String(report.confirmedBookings)],
        ["Checked-In Guests", String(report.checkedInBookings)],
        ["Pending Bookings", String(report.pendingBookings)],
        ["Cancelled/Rejected Bookings", String(report.cancelledBookings)],
        ["Total Physical Rooms", String(report.totalPhysicalRooms)],
        ["Occupied Tonight", String(report.occupiedRoomsTonight)],
        ["Available Tonight", String(report.availableRoomsTonight)],
        ["Occupancy Rate (%)", `${report.occupancyRatePct}%`],
        ["Confirmed Revenue (EGP)", String(report.revenueEgp)],
        ["Confirmed Revenue (USD)", String(report.revenueUsd)],
        ["Deposits Collected (EGP)", String(report.depositsCollectedEgp)],
        ["Deposits Collected (USD)", String(report.depositsCollectedUsd)],
        ["Remaining Balance (EGP)", String(report.remainingBalanceEgp)],
        ["Remaining Balance (USD)", String(report.remainingBalanceUsd)],
        ["Tour/Transfer Requests", String(report.tourRequestsTotal)],
        ["Tour/Transfer Revenue (USD)", String(report.tourRevenueUsd)],
        ["Tour/Transfer Revenue (EGP)", String(report.tourRevenueEgp)],
      ];
      const csv =
        "\uFEFF" +
        lines.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="keylany-report-${period}.csv"`,
        },
      });
    }

    return jsonOk({ report });
  } catch (err) {
    return jsonError(err);
  }
}
