import { getDb } from "@/lib/db";

export type ReportPeriod = "daily" | "monthly" | "yearly" | "all";

export interface HotelAnalyticsReport {
  period: ReportPeriod;
  dateFilterLabel: string;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  checkedInBookings: number;
  totalPhysicalRooms: number;
  occupiedRoomsTonight: number;
  availableRoomsTonight: number;
  occupancyRatePct: number;
  revenueEgp: number;
  revenueUsd: number;
  depositsCollectedEgp: number;
  depositsCollectedUsd: number;
  remainingBalanceEgp: number;
  remainingBalanceUsd: number;
  tourRequestsTotal: number;
  tourRevenueUsd: number;
  tourRevenueEgp: number;
  staffPerformance: Array<{
    staffId: string;
    fullName: string;
    role: string;
    handledCount: number;
  }>;
}

export async function getHotelAnalyticsReport(
  period: ReportPeriod = "all"
): Promise<HotelAnalyticsReport> {
  const db = await getDb();
  const today = new Date().toISOString().slice(0, 10);
  const yearMonth = today.slice(0, 7);
  const year = today.slice(0, 4);

  let dateWhere = "";
  const params: string[] = [];
  let label = "All Time";

  if (period === "daily") {
    params.push(today);
    dateWhere = "WHERE substr(created_at, 1, 10) = $1";
    label = today;
  } else if (period === "monthly") {
    params.push(yearMonth);
    dateWhere = "WHERE substr(created_at, 1, 7) = $1";
    label = yearMonth;
  } else if (period === "yearly") {
    params.push(year);
    dateWhere = "WHERE substr(created_at, 1, 4) = $1";
    label = year;
  }

  const bookings = await db.query<{
    status: string;
    currency: "EGP" | "USD";
    estimated_total: number;
    deposit_amount: number;
    remaining_amount: number | null;
    assigned_staff_id: string | null;
  }>(
    `SELECT status, currency, estimated_total, deposit_amount, remaining_amount, assigned_staff_id
     FROM booking_requests ${dateWhere}`,
    params
  );

  const pendingStatuses = new Set([
    "new_request",
    "under_review",
    "available",
    "awaiting_deposit",
    "deposit_received",
  ]);
  const confirmedStatuses = new Set(["confirmed", "checked_in", "checked_out", "completed"]);
  const cancelledStatuses = new Set(["cancelled", "rejected"]);

  let confirmedBookings = 0;
  let pendingBookings = 0;
  let cancelledBookings = 0;
  let checkedInBookings = 0;
  let revenueEgp = 0;
  let revenueUsd = 0;
  let depositsCollectedEgp = 0;
  let depositsCollectedUsd = 0;
  let remainingBalanceEgp = 0;
  let remainingBalanceUsd = 0;

  const staffCounts = new Map<string, number>();

  for (const b of bookings) {
    if (b.assigned_staff_id) {
      staffCounts.set(
        b.assigned_staff_id,
        (staffCounts.get(b.assigned_staff_id) ?? 0) + 1
      );
    }

    if (b.status === "checked_in") checkedInBookings += 1;
    if (confirmedStatuses.has(b.status)) {
      confirmedBookings += 1;
      const total = Number(b.estimated_total ?? 0);
      const dep = Number(b.deposit_amount ?? 0);
      const rem =
        b.remaining_amount !== null && b.remaining_amount !== undefined
          ? Number(b.remaining_amount)
          : Math.max(0, total - dep);

      if (b.currency === "EGP") {
        revenueEgp += total;
        depositsCollectedEgp += dep;
        remainingBalanceEgp += rem;
      } else {
        revenueUsd += total;
        depositsCollectedUsd += dep;
        remainingBalanceUsd += rem;
      }
    } else if (pendingStatuses.has(b.status)) {
      pendingBookings += 1;
    } else if (cancelledStatuses.has(b.status)) {
      cancelledBookings += 1;
    }
  }

  const physicalRow = await db.queryOne<{ total: number | null }>(
    "SELECT SUM(physical_inventory) as total FROM room_types WHERE is_active = 1"
  );
  const occupiedRow = await db.queryOne<{ total: number | null }>(
    `SELECT SUM(rooms_count) as total FROM booking_requests
     WHERE status IN ('confirmed', 'checked_in')
       AND arrival_date <= $1 AND departure_date > $1`,
    [today]
  );

  const totalPhysicalRooms = Number(physicalRow?.total ?? 0);
  const occupiedRoomsTonight = Number(occupiedRow?.total ?? 0);
  const availableRoomsTonight = Math.max(0, totalPhysicalRooms - occupiedRoomsTonight);
  const occupancyRatePct =
    totalPhysicalRooms > 0
      ? Math.round((occupiedRoomsTonight / totalPhysicalRooms) * 100)
      : 0;

  const tourReqs = await db.query<{
    estimated_total: number;
    currency: "EGP" | "USD";
    status: string;
  }>(
    `SELECT estimated_total, currency, status FROM tour_booking_requests ${dateWhere}`,
    params
  );

  let tourRevenueUsd = 0;
  let tourRevenueEgp = 0;
  for (const t of tourReqs) {
    if (t.status !== "cancelled") {
      if (t.currency === "EGP") tourRevenueEgp += Number(t.estimated_total ?? 0);
      else tourRevenueUsd += Number(t.estimated_total ?? 0);
    }
  }

  const users = await db.query<{
    id: string;
    full_name: string;
    role: string;
  }>("SELECT id, full_name, role FROM users ORDER BY created_at ASC");

  const staffPerformance = users.map((u) => ({
    staffId: u.id,
    fullName: u.full_name,
    role: u.role,
    handledCount: staffCounts.get(u.id) ?? 0,
  }));

  return {
    period,
    dateFilterLabel: label,
    totalBookings: bookings.length,
    confirmedBookings,
    pendingBookings,
    cancelledBookings,
    checkedInBookings,
    totalPhysicalRooms,
    occupiedRoomsTonight,
    availableRoomsTonight,
    occupancyRatePct,
    revenueEgp: Number(revenueEgp.toFixed(2)),
    revenueUsd: Number(revenueUsd.toFixed(2)),
    depositsCollectedEgp: Number(depositsCollectedEgp.toFixed(2)),
    depositsCollectedUsd: Number(depositsCollectedUsd.toFixed(2)),
    remainingBalanceEgp: Number(remainingBalanceEgp.toFixed(2)),
    remainingBalanceUsd: Number(remainingBalanceUsd.toFixed(2)),
    tourRequestsTotal: tourReqs.length,
    tourRevenueUsd: Number(tourRevenueUsd.toFixed(2)),
    tourRevenueEgp: Number(tourRevenueEgp.toFixed(2)),
    staffPerformance,
  };
}
