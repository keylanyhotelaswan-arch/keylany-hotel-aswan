"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import {
  BOOKING_STATUSES,
  type BookingRequest,
  type BookingStatus,
} from "@/types/hotel";

const STATUS_VARIANTS: Record<
  BookingStatus,
  "sand" | "gold" | "navy" | "success" | "warning" | "danger"
> = {
  new_request: "warning",
  under_review: "gold",
  available: "gold",
  awaiting_deposit: "warning",
  deposit_received: "navy",
  confirmed: "success",
  checked_in: "navy",
  checked_out: "sand",
  cancelled: "danger",
  rejected: "danger",
  completed: "sand",
};

export function BookingsTab({
  initialBookings,
  canConfirmDeposit,
  lang = "en",
  onUpdated,
}: {
  initialBookings: BookingRequest[];
  canConfirmDeposit: boolean;
  lang?: AdminLang;
  onUpdated: () => void;
}) {
  const t = ADMIN_I18N[lang].bookings;
  const stLabels = ADMIN_I18N[lang].statuses;
  const [bookings, setBookings] = useState<BookingRequest[]>(initialBookings);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<BookingRequest | null>(
    initialBookings[0] ?? null
  );

  const [editStatus, setEditStatus] = useState<BookingStatus>(
    initialBookings[0]?.status ?? "new_request"
  );
  const [depositAmount, setDepositAmount] = useState<number>(
    initialBookings[0]?.depositAmount ?? 0
  );
  const [depositVerified, setDepositVerified] = useState<boolean>(
    initialBookings[0]?.depositVerified ?? false
  );
  const [paymentReference, setPaymentReference] = useState<string>(
    initialBookings[0]?.paymentReference ?? ""
  );
  const [transferReceiptUrl, setTransferReceiptUrl] = useState<string>(
    initialBookings[0]?.transferReceiptUrl ?? ""
  );
  const [internalNotes, setInternalNotes] = useState<string>(
    initialBookings[0]?.internalNotes ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function selectBooking(b: BookingRequest) {
    setSelected(b);
    setEditStatus(b.status);
    setDepositAmount(b.depositAmount);
    setDepositVerified(b.depositVerified);
    setPaymentReference(b.paymentReference || "");
    setTransferReceiptUrl(b.transferReceiptUrl || "");
    setInternalNotes(b.internalNotes || "");
    setFeedback(null);
  }

  async function refreshList(nextStatus = statusFilter, nextSearch = search) {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    const res = await fetch(`/api/bookings?${params.toString()}`);
    const data = await res.json();
    if (res.ok && data.ok) {
      setBookings(data.data.bookings);
      if (selected) {
        const updatedSel = data.data.bookings.find(
          (x: BookingRequest) => x.id === selected.id
        );
        if (updatedSel) selectBooking(updatedSel);
      }
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          depositAmount: Number(depositAmount),
          depositVerified,
          paymentReference: paymentReference.trim() || null,
          transferReceiptUrl: transferReceiptUrl.trim() || null,
          internalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to update booking");
      }
      setFeedback({ type: "ok", text: t.updatedMsg });
      await refreshList();
      onUpdated();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Update failed",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                refreshList(statusFilter, e.target.value);
              }}
              className="input-hotel !ps-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              refreshList(e.target.value, search);
            }}
            className="input-hotel !w-auto"
          >
            <option value="all">{t.allStatuses}</option>
            {BOOKING_STATUSES.map((st) => (
              <option key={st} value={st}>
                {stLabels[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="card-hotel overflow-hidden">
          <div className="divide-y divide-sand-200 max-h-[600px] overflow-y-auto">
            {bookings.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                {t.empty}
              </div>
            ) : (
              bookings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => selectBooking(b)}
                  className={`w-full p-4 text-start transition hover:bg-sand-50 ${
                    selected?.id === b.id ? "bg-sand-100/80" : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-navy-900">
                      {b.referenceCode}
                    </span>
                    <Badge variant={STATUS_VARIANTS[b.status]}>
                      {stLabels[b.status]}
                    </Badge>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-semibold text-sm text-navy-900">
                      {b.guestName}
                    </span>
                    <span className="text-sm font-bold text-navy-900">
                      {b.estimatedTotal} {b.currency}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {b.roomNameSnapshot} · {b.roomsCount} {t.roomShort} · {b.arrivalDate} →{" "}
                    {b.departureDate} ({b.nights} {t.nightsSuffix})
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5">
        {selected ? (
          <form onSubmit={handleSave} className="card-hotel p-6 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-sand-200 pb-4">
              <div>
                <div className="font-mono text-xs font-bold text-gold-700">
                  {selected.referenceCode}
                </div>
                <h3 className="font-serif text-xl font-semibold text-navy-900">
                  {selected.guestName}
                </h3>
                <div className="text-xs text-slate-500">
                  {selected.guestPhone}
                  {selected.guestEmail ? ` · ${selected.guestEmail}` : ""}
                </div>
              </div>
              <Badge variant={STATUS_VARIANTS[selected.status]}>
                {stLabels[selected.status]}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-sand-50 p-3 text-xs">
              <div>
                <span className="text-slate-500">{t.nationality}:</span>{" "}
                <strong>{selected.nationalityCategory}</strong>
              </div>
              <div>
                <span className="text-slate-500">{t.room}:</span>{" "}
                <strong>
                  {selected.roomNameSnapshot} × {selected.roomsCount}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">{t.stay}:</span>{" "}
                <strong dir="ltr">
                  {selected.arrivalDate} → {selected.departureDate}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">{t.guests}:</span>{" "}
                <strong>
                  {selected.adults}A / {selected.children}C
                </strong>
              </div>
              <div className="col-span-2 border-t border-sand-200 pt-2 flex justify-between">
                <span>{t.estimatedTotal}:</span>
                <strong className="text-sm text-navy-900">
                  {selected.estimatedTotal} {selected.currency}
                </strong>
              </div>
              <div className="col-span-2 flex justify-between text-xs">
                <span className="text-slate-500">
                  {lang === "ar" ? "المتبقي بعد العربون:" : "Remaining Balance:"}
                </span>
                <strong className="text-terracotta-600">
                  {Math.max(0, selected.estimatedTotal - Number(depositAmount || 0)).toFixed(2)}{" "}
                  {selected.currency}
                </strong>
              </div>
            </div>

            {selected.guestNotes && (
              <div className="rounded-xl border border-sand-200 p-3 text-xs text-slate-700">
                <strong className="block text-navy-900 mb-1">{t.guestNotes}</strong>
                {selected.guestNotes}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                {t.bookingStatus}
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                className="input-hotel"
              >
                {BOOKING_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {stLabels[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  {t.depositAmount} ({selected.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="input-hotel"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!canConfirmDeposit}
                    checked={depositVerified}
                    onChange={(e) => setDepositVerified(e.target.checked)}
                    className="h-4 w-4 rounded border-sand-300"
                  />
                  {t.depositVerified}
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  {lang === "ar" ? "مرجع التحويل" : "Transfer Ref"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="InstaPay / Bank Ref"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  {lang === "ar" ? "رابط إثبات التحويل" : "Receipt Proof URL"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://..."
                  value={transferReceiptUrl}
                  onChange={(e) => setTransferReceiptUrl(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                {t.internalNotes}
              </label>
              <textarea
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                className="input-hotel"
              />
            </div>

            {selected.assignedStaffName && (
              <p className="text-[11px] text-slate-500">
                {t.lastHandledBy} <strong>{selected.assignedStaffName}</strong>
              </p>
            )}

            {feedback && (
              <div
                className={`rounded-xl px-3 py-2 text-xs font-medium ${
                  feedback.type === "ok"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-primary w-full"
            >
              {saving ? t.saving : t.saveBtn}
            </button>
          </form>
        ) : (
          <div className="card-hotel p-8 text-center text-sm text-slate-500">
            {t.selectPrompt}
          </div>
        )}
      </div>
    </div>
  );
}
