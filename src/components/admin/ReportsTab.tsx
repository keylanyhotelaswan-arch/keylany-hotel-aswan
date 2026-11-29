"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Download, Printer } from "lucide-react";
import type { AdminLang } from "@/features/admin/admin-i18n";
import type {
  HotelAnalyticsReport,
  ReportPeriod,
} from "@/features/admin/reports-service";

export function ReportsTab({ lang = "en" }: { lang?: AdminLang }) {
  const isAr = lang === "ar";
  const [period, setPeriod] = useState<ReportPeriod>("all");
  const [report, setReport] = useState<HotelAnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);

  async function load(p: ReportPeriod) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports?period=${p}`);
      const json = await res.json();
      if (res.ok && json.ok) {
        setReport(json.data.report);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(period);
  }, [period]);

  const periods: Array<{ id: ReportPeriod; labelAr: string; labelEn: string }> = [
    { id: "daily", labelAr: "يومي", labelEn: "Daily" },
    { id: "monthly", labelAr: "شهري", labelEn: "Monthly" },
    { id: "yearly", labelAr: "سنوي", labelEn: "Yearly" },
    { id: "all", labelAr: "الإجمالي الكلي", labelEn: "All Time" },
  ];

  return (
    <div className="space-y-6" data-testid="reports-analytics-tab">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy-900 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-gold-600" />
            {isAr ? "التقارير والإحصائيات المالية والتشغيلية" : "Hotel Revenue, Occupancy & Staff Reports"}
          </h2>
          <p className="text-xs text-slate-500">
            {isAr
              ? "أرقام حية من قاعدة البيانات دون أي بيانات وهمية مع دعم التصدير إلى Excel (CSV) والطباعة كـ PDF."
              : "Live SQL aggregations across bookings, deposits, room occupancy, tours, and staff handling."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-sand-300 bg-white p-1">
            {periods.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  period === p.id
                    ? "bg-navy-900 text-white"
                    : "text-navy-900 hover:bg-sand-100"
                }`}
              >
                {isAr ? p.labelAr : p.labelEn}
              </button>
            ))}
          </div>

          <a
            href={`/api/admin/reports?period=${period}&format=csv`}
            className="btn-outline !py-1.5 !px-3 !text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            {isAr ? "تصدير Excel (CSV)" : "Export Excel (CSV)"}
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-gold !py-1.5 !px-3 !text-xs"
          >
            <Printer className="h-3.5 w-3.5" />
            {isAr ? "طباعة / PDF" : "Print / PDF"}
          </button>
        </div>
      </div>

      {loading || !report ? (
        <div className="card-hotel p-8 text-center text-sm text-slate-500">
          {isAr ? "جاري تحميل التقارير..." : "Loading analytics report..."}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-hotel p-4">
              <div className="text-xs text-slate-500">{isAr ? "إجمالي الحجوزات" : "Total Bookings"}</div>
              <div className="mt-1 text-2xl font-bold text-navy-900">{report.totalBookings}</div>
              <div className="mt-1 text-[11px] text-slate-600">
                {isAr
                  ? `مؤكد: ${report.confirmedBookings} · معلق: ${report.pendingBookings} · ملغي: ${report.cancelledBookings}`
                  : `Confirmed: ${report.confirmedBookings} · Pending: ${report.pendingBookings} · Cancelled: ${report.cancelledBookings}`}
              </div>
            </div>

            <div className="card-hotel p-4">
              <div className="text-xs text-slate-500">{isAr ? "نسبة الإشغال الليلة" : "Tonight Occupancy Rate"}</div>
              <div className="mt-1 text-2xl font-bold text-emerald-700">{report.occupancyRatePct}%</div>
              <div className="mt-1 text-[11px] text-slate-600">
                {isAr
                  ? `محجوز: ${report.occupiedRoomsTonight} / متاح: ${report.availableRoomsTonight} (إجمالي ${report.totalPhysicalRooms})`
                  : `Occupied: ${report.occupiedRoomsTonight} · Available: ${report.availableRoomsTonight} / ${report.totalPhysicalRooms}`}
              </div>
            </div>

            <div className="card-hotel p-4">
              <div className="text-xs text-slate-500">{isAr ? "إيرادات الغرف المؤكدة" : "Confirmed Room Revenue"}</div>
              <div className="mt-1 text-lg font-bold text-navy-900">
                {report.revenueEgp.toLocaleString()} EGP
              </div>
              <div className="text-sm font-bold text-gold-700">
                ${report.revenueUsd.toLocaleString()} USD
              </div>
            </div>

            <div className="card-hotel p-4">
              <div className="text-xs text-slate-500">{isAr ? "العربون المحصل / المتبقي" : "Deposits vs Remaining"}</div>
              <div className="mt-1 text-xs font-semibold text-emerald-700">
                {isAr ? "محصل:" : "Collected:"} {report.depositsCollectedEgp.toLocaleString()} EGP · ${report.depositsCollectedUsd.toLocaleString()} USD
              </div>
              <div className="mt-1 text-xs font-semibold text-terracotta-600">
                {isAr ? "متبقي:" : "Remaining:"} {report.remainingBalanceEgp.toLocaleString()} EGP · ${report.remainingBalanceUsd.toLocaleString()} USD
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-hotel p-5 space-y-3">
              <h3 className="font-serif text-lg font-semibold text-navy-900">
                {isAr ? "الرحلات السياحية والانتقالات" : "Tours & Transfers Requests"}
              </h3>
              <div className="grid grid-cols-3 gap-3 rounded-xl bg-sand-50 p-4 text-xs">
                <div>
                  <div className="text-slate-500">{isAr ? "إجمالي الطلبات" : "Requests"}</div>
                  <div className="text-lg font-bold text-navy-900">{report.tourRequestsTotal}</div>
                </div>
                <div>
                  <div className="text-slate-500">{isAr ? "إيراد (دولار)" : "Revenue (USD)"}</div>
                  <div className="text-lg font-bold text-navy-900">${report.tourRevenueUsd}</div>
                </div>
                <div>
                  <div className="text-slate-500">{isAr ? "إيراد (ج.م)" : "Revenue (EGP)"}</div>
                  <div className="text-lg font-bold text-navy-900">{report.tourRevenueEgp}</div>
                </div>
              </div>
            </div>

            <div className="card-hotel p-5 space-y-3">
              <h3 className="font-serif text-lg font-semibold text-navy-900">
                {isAr ? "أداء فريق العمل" : "Staff Booking Activity"}
              </h3>
              <div className="divide-y divide-sand-100 text-xs">
                {report.staffPerformance.map((s) => (
                  <div key={s.staffId} className="flex items-center justify-between py-2">
                    <div>
                      <strong className="text-navy-900">{s.fullName}</strong>{" "}
                      <span className="text-slate-500">({s.role})</span>
                    </div>
                    <span className="rounded-full bg-sand-100 px-2.5 py-0.5 font-bold text-navy-900">
                      {s.handledCount} {isAr ? "حجز" : "booking(s)"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
