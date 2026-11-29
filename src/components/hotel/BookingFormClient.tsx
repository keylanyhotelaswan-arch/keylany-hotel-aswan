"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  HeartHandshake,
  MessageCircle,
  Moon,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { NationalitySelector } from "@/components/hotel/NationalitySelector";
import { useNationality } from "@/components/layout/NationalityContext";
import { BOOKING_RULES_I18N } from "@/features/booking/rules-i18n";
import {
  formatMoney,
  pickLocalized,
  type TranslationBundle,
} from "@/features/localization/dictionary";
import { calculateStayPrice, isLargeBedRoom } from "@/features/pricing/calculator";
import {
  addDaysIso,
  computeStayNightsCount,
  getLargeBedUiText,
  getTodayIso,
} from "@/features/pricing/large-bed-copy";
import type {
  BookingRequest,
  Locale,
  PriceCalculationResult,
  PricingSeason,
  RoomType,
} from "@/types/hotel";

function getInitialDates(initArrival?: string, initDeparture?: string) {
  const today = getTodayIso();
  const arr = initArrival || addDaysIso(today, 1);
  const rawDep = initDeparture || addDaysIso(arr, 2);
  const dep = rawDep <= arr ? addDaysIso(arr, 1) : rawDep;
  return { today, arr, dep };
}

export function BookingFormClient({
  rooms,
  seasons = [],
  locale,
  t,
  initialRoomId,
  initialArrival,
  initialDeparture,
  initialAdults,
}: {
  rooms: RoomType[];
  seasons?: PricingSeason[];
  locale: Locale;
  t: TranslationBundle;
  initialRoomId?: string;
  initialArrival?: string;
  initialDeparture?: string;
  initialAdults?: number;
}) {
  const { nationality } = useNationality();
  const initialDates = useMemo(
    () => getInitialDates(initialArrival, initialDeparture),
    [initialArrival, initialDeparture]
  );

  const matchedInitialRoom = initialRoomId
    ? rooms.find((r) => r.id === initialRoomId || r.slug === initialRoomId)
    : undefined;

  const [roomTypeId, setRoomTypeId] = useState(
    matchedInitialRoom?.id || rooms[0]?.id || ""
  );
  const [arrivalDate, setArrivalDate] = useState(initialDates.arr);
  const [departureDate, setDepartureDate] = useState(initialDates.dep);
  const [adults, setAdults] = useState(() => {
    const cap = matchedInitialRoom?.maxOccupancy ?? 7;
    if (initialAdults && initialAdults >= 1) return Math.min(initialAdults, cap);
    return matchedInitialRoom ? Math.min(2, cap) : 1;
  });
  const [children, setChildren] = useState(0);
  const [coupleSharedBed, setCoupleSharedBed] = useState(false);
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestNotes, setGuestNotes] = useState("");

  const [calculation, setCalculation] = useState<PriceCalculationResult | null>(
    null
  );
  const [availabilityInfo, setAvailabilityInfo] = useState<{
    physicalInventory: number;
    minAvailable: number;
  } | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    booking: BookingRequest;
    whatsappUrl: string;
    whatsappMessage: string;
  } | null>(null);

  const rulesText = BOOKING_RULES_I18N[locale] ?? BOOKING_RULES_I18N.en;
  const lbText = getLargeBedUiText(locale);
  const selectedRoom = rooms.find((r) => r.id === roomTypeId);
  const doubleRoom =
    rooms.find((r) => r.id === "room_double" || r.slug === "double-room") ?? null;
  const maxGuestsAllowed = selectedRoom
    ? selectedRoom.maxOccupancy * roomsCount
    : 30;
  const maxRoomsAllowed = selectedRoom ? selectedRoom.physicalInventory : 10;
  const totalGuests = adults + children;
  const nightsCount = computeStayNightsCount(arrivalDate, departureDate);
  const minDepartureDate = addDaysIso(arrivalDate, 1);

  const instantCalculation = useMemo<PriceCalculationResult | null>(() => {
    if (!nationality || !selectedRoom || !arrivalDate || !departureDate) {
      return null;
    }
    try {
      return calculateStayPrice({
        room: selectedRoom,
        doubleRoom,
        seasons,
        nationality,
        arrivalDate,
        departureDate,
        roomsCount,
        guestsCount: totalGuests,
      });
    } catch {
      return null;
    }
  }, [
    nationality,
    selectedRoom,
    doubleRoom,
    seasons,
    arrivalDate,
    departureDate,
    roomsCount,
    totalGuests,
  ]);

  const activeCalculation = calculation ?? instantCalculation;
  const occupancyExceeded = selectedRoom ? totalGuests > maxGuestsAllowed : false;
  const isCoupleSingleRoomCase = Boolean(
    selectedRoom?.allowCoupleSharedBed && totalGuests > roomsCount
  );
  const singleCoupleViolation = Boolean(
    selectedRoom?.allowCoupleSharedBed &&
      ((totalGuests > roomsCount && !coupleSharedBed) ||
        (totalGuests > roomsCount && children > 0))
  );
  const insufficientAvailability = Boolean(
    availabilityInfo && availabilityInfo.minAvailable < roomsCount
  );

  function handleArrivalChange(nextArrival: string) {
    if (!nextArrival) return;
    setArrivalDate(nextArrival);
    if (departureDate <= nextArrival) {
      setDepartureDate(addDaysIso(nextArrival, 1));
    }
  }

  function handleDepartureChange(nextDeparture: string) {
    if (!nextDeparture) return;
    if (nextDeparture <= arrivalDate) {
      setDepartureDate(addDaysIso(arrivalDate, 1));
    } else {
      setDepartureDate(nextDeparture);
    }
  }

  function handleRoomChange(nextRoomId: string) {
    setRoomTypeId(nextRoomId);
    setCoupleSharedBed(false);
    const nextRoom = rooms.find((r) => r.id === nextRoomId);
    if (!nextRoom) return;
    const clampedRooms = Math.min(roomsCount, Math.max(1, nextRoom.physicalInventory));
    setRoomsCount(clampedRooms);
    const nextMaxGuests = nextRoom.maxOccupancy * clampedRooms;
    if (nextRoom.allowCoupleSharedBed) {
      setChildren(0);
      setAdults((prev) => Math.min(Math.max(1, prev), nextMaxGuests));
    } else if (adults + children > nextMaxGuests) {
      setChildren(0);
      setAdults(Math.min(adults, nextMaxGuests));
    }
  }

  useEffect(() => {
    if (!nationality || !roomTypeId || !arrivalDate || !departureDate) {
      setCalculation(null);
      setAvailabilityInfo(null);
      return;
    }

    let cancelled = false;
    setCalculating(true);
    setCalcError(null);

    fetch("/api/pricing/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomTypeId,
        nationalityCategory: nationality,
        arrivalDate,
        departureDate,
        roomsCount,
        adults,
        children,
      }),
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok || !payload.ok) {
          throw new Error(payload.error || t.booking.invalidDates);
        }
        if (!cancelled) {
          setCalculation(payload.data.calculation);
          setAvailabilityInfo(payload.data.availability || null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCalculation(null);
          setAvailabilityInfo(null);
          setCalcError(err instanceof Error ? err.message : t.common.errorGeneric);
        }
      })
      .finally(() => {
        if (!cancelled) setCalculating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    nationality,
    roomTypeId,
    arrivalDate,
    departureDate,
    roomsCount,
    adults,
    children,
    t,
  ]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nationality) {
      setSubmitError(t.nationality.promptSubtitle);
      return;
    }
    if (occupancyExceeded) {
      setSubmitError(t.booking.occupancyExceeded);
      return;
    }
    if (selectedRoom?.allowCoupleSharedBed && totalGuests > roomsCount) {
      if (children > 0) {
        setSubmitError(rulesText.coupleNoChildrenError);
        return;
      }
      if (!coupleSharedBed) {
        setSubmitError(rulesText.coupleRuleRequiredError);
        return;
      }
    }
    if (insufficientAvailability) {
      setSubmitError(rulesText.unavailableForDates);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nationalityCategory: nationality,
          arrivalDate,
          departureDate,
          adults,
          children,
          coupleSharedBed: isCoupleSingleRoomCase ? coupleSharedBed : false,
          roomsCount,
          roomTypeId,
          guestName,
          guestPhone,
          guestEmail,
          guestNotes,
          locale,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || t.common.errorGeneric);
      }
      setSubmitted(payload.data);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : t.common.errorGeneric
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="card-hotel mx-auto max-w-3xl p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              {t.booking.successTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.booking.successMessage}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-sand-100 px-3.5 py-1.5 text-sm font-semibold text-navy-900">
              <span>{t.booking.referenceCode}:</span>
              <span dir="ltr" data-testid="booking-ref-code">
                {submitted.booking.referenceCode}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-sand-50 p-5">
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-slate-500">{t.booking.roomType}:</span>{" "}
              <strong>{submitted.booking.roomNameSnapshot}</strong>
            </div>
            <div>
              <span className="text-slate-500">{t.booking.nightsLabel}:</span>{" "}
              <strong>{submitted.booking.nights}</strong>
            </div>
            <div>
              <span className="text-slate-500">{t.booking.arrivalDate}:</span>{" "}
              <strong dir="ltr">{submitted.booking.arrivalDate}</strong>
            </div>
            <div>
              <span className="text-slate-500">{t.booking.departureDate}:</span>{" "}
              <strong dir="ltr">{submitted.booking.departureDate}</strong>
            </div>
            <div>
              <span className="text-slate-500">{t.booking.estimatedTotal}:</span>{" "}
              <strong>
                {formatMoney(
                  submitted.booking.estimatedTotal,
                  submitted.booking.currency,
                  locale
                )}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Status:</span>{" "}
              <strong className="text-amber-700">
                {t.statuses[submitted.booking.status]}
              </strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-navy-900/15 bg-navy-900 p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
            WhatsApp Message Preview
          </p>
          <pre
            dir="ltr"
            data-testid="whatsapp-message-preview"
            className="mt-2 whitespace-pre-wrap font-mono text-xs leading-relaxed text-sand-100"
          >
            {submitted.whatsappMessage}
          </pre>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={submitted.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-launch-link"
              className="btn-gold"
            >
              <MessageCircle className="h-4 w-4" />
              {t.booking.openWhatsApp}
            </a>
            <span className="text-xs text-sand-200">{t.booking.whatsappHint}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
        <div className="card-hotel p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-navy-900">
            {t.booking.stepNationality}
          </h2>
          <NationalitySelector t={t} compact />
        </div>

        <div className="card-hotel p-6 space-y-4 border-gold-300/60 shadow-[0_12px_36px_-14px_rgba(15,41,66,0.16)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-navy-900">
              {t.booking.stepStay}
            </h2>
            <span
              data-testid="booking-nights-pill"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-300 bg-gold-50 px-3 py-1 text-xs font-extrabold text-navy-900"
            >
              <Moon className="h-3.5 w-3.5 text-gold-600" />
              <span>
                {nightsCount}{" "}
                {nightsCount === 1 ? lbText.nightSingle : lbText.nightsPlural}
              </span>
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-sand-200 bg-sand-50/70 p-3 transition focus-within:border-gold-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-gold-300/35">
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                {t.booking.arrivalDate}
              </label>
              <input
                type="date"
                required
                min={initialDates.today}
                value={arrivalDate}
                onChange={(e) => handleArrivalChange(e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-navy-900 focus:outline-none"
              />
            </div>
            <div className="rounded-2xl border border-sand-200 bg-sand-50/70 p-3 transition focus-within:border-gold-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-gold-300/35">
              <label className="mb-1 block text-xs font-semibold text-navy-900">
                {t.booking.departureDate}
              </label>
              <input
                type="date"
                required
                min={minDepartureDate}
                value={departureDate}
                onChange={(e) => handleDepartureChange(e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                {t.booking.roomType}
              </label>
              <select
                value={roomTypeId}
                data-testid="booking-room-select"
                onChange={(e) => handleRoomChange(e.target.value)}
                className="input-hotel"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {pickLocalized(r.names, locale)} ({t.rooms.upToGuests}{" "}
                    {r.maxOccupancy} · {r.physicalInventory})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                {t.booking.roomsCount}
              </label>
              <input
                type="number"
                min={1}
                max={maxRoomsAllowed}
                data-testid="booking-rooms-count"
                value={roomsCount}
                onChange={(e) =>
                  setRoomsCount(
                    Math.max(1, Math.min(maxRoomsAllowed, Number(e.target.value) || 1))
                  )
                }
                className="input-hotel"
              />
            </div>
          </div>

          {selectedRoom && (
            <div
              data-testid="selected-room-capacity-info"
              className="grid gap-2 rounded-xl border border-sand-200 bg-sand-50 p-3.5 text-xs text-slate-700 sm:grid-cols-3"
            >
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-gold-600 shrink-0" />
                <span>
                  {rulesText.roomCapacityBadge}{" "}
                  <strong className="text-navy-900">
                    {selectedRoom.maxOccupancy * roomsCount}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-gold-600 shrink-0" />
                <span>
                  {rulesText.unitsInHotel}{" "}
                  <strong className="text-navy-900">
                    {selectedRoom.physicalInventory}
                  </strong>
                </span>
              </div>
              <div>
                {availabilityInfo && (
                  <span>
                    {rulesText.availableForDates}{" "}
                    <strong
                      className={
                        availabilityInfo.minAvailable < roomsCount
                          ? "text-rose-700"
                          : "text-emerald-700"
                      }
                    >
                      {availabilityInfo.minAvailable}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                {t.booking.adults}
              </label>
              <select
                data-testid="booking-adults-input"
                value={Math.min(adults, maxGuestsAllowed)}
                onChange={(e) => {
                  const val = Math.max(
                    1,
                    Math.min(maxGuestsAllowed, Number(e.target.value) || 1)
                  );
                  setAdults(val);
                  if (val <= roomsCount) setCoupleSharedBed(false);
                  if (selectedRoom?.allowCoupleSharedBed) {
                    setChildren(0);
                  } else if (val + children > maxGuestsAllowed) {
                    setChildren(Math.max(0, maxGuestsAllowed - val));
                  }
                }}
                className="input-hotel"
              >
                {Array.from({ length: maxGuestsAllowed }, (_, idx) => idx + 1).map(
                  (num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                {t.booking.children}
              </label>
              <select
                disabled={
                  Boolean(selectedRoom?.allowCoupleSharedBed) ||
                  maxGuestsAllowed - adults <= 0
                }
                data-testid="booking-children-input"
                value={
                  selectedRoom?.allowCoupleSharedBed
                    ? 0
                    : Math.min(children, Math.max(0, maxGuestsAllowed - adults))
                }
                onChange={(e) =>
                  setChildren(
                    Math.max(
                      0,
                      Math.min(
                        maxGuestsAllowed - adults,
                        Number(e.target.value) || 0
                      )
                    )
                  )
                }
                className="input-hotel disabled:bg-sand-100"
              >
                {Array.from(
                  {
                    length: selectedRoom?.allowCoupleSharedBed
                      ? 1
                      : Math.max(1, maxGuestsAllowed - adults + 1),
                  },
                  (_, idx) => idx
                ).map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isCoupleSingleRoomCase && (
            <div
              data-testid="single-room-couple-notice"
              className="rounded-xl border border-gold-300 bg-gold-50 p-4 space-y-3 text-xs text-navy-900"
            >
              <div className="flex items-start gap-2.5">
                <HeartHandshake className="h-5 w-5 shrink-0 text-gold-700 mt-0.5" />
                <div>
                  <strong className="block text-sm">
                    {rulesText.coupleRuleTitle}
                  </strong>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {rulesText.coupleRuleDesc}
                  </p>
                </div>
              </div>
              <label className="flex items-start gap-2.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="couple-shared-bed-checkbox"
                  checked={coupleSharedBed}
                  onChange={(e) => setCoupleSharedBed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gold-400"
                />
                <span>{rulesText.coupleRuleCheckbox}</span>
              </label>
            </div>
          )}

          {insufficientAvailability && (
            <div
              data-testid="insufficient-availability-alert"
              className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
              <span>{rulesText.unavailableForDates}</span>
            </div>
          )}

          {occupancyExceeded && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>{t.booking.occupancyExceeded}</span>
            </div>
          )}
        </div>

        <div className="card-hotel p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-navy-900">
            {t.booking.stepGuest}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                {t.booking.fullName} *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="input-hotel"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                {t.booking.phone} *
              </label>
              <input
                type="tel"
                required
                minLength={6}
                dir="ltr"
                placeholder="+20 1..."
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="input-hotel"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              {t.booking.emailOptional}
            </label>
            <input
              type="email"
              dir="ltr"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              className="input-hotel"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              {t.booking.notes}
            </label>
            <textarea
              rows={3}
              value={guestNotes}
              onChange={(e) => setGuestNotes(e.target.value)}
              className="input-hotel"
            />
          </div>
        </div>

        {submitError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={
            submitting ||
            !nationality ||
            occupancyExceeded ||
            singleCoupleViolation ||
            insufficientAvailability ||
            Boolean(calcError)
          }
          data-testid="booking-submit-btn"
          className="btn-gold w-full !py-3.5 text-base"
        >
          <MessageCircle className="h-5 w-5" />
          {submitting ? t.booking.submitting : t.booking.submitButton}
        </button>
      </form>

      <aside className="space-y-6 lg:col-span-5">
        <div className="card-hotel p-6 space-y-5 sticky top-24">
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {t.booking.summaryTitle}
          </h2>

          {!nationality ? (
            <div className="rounded-xl border border-dashed border-gold-300 bg-gold-50/60 p-4 text-sm text-gold-800">
              {t.nationality.selectToReveal}
            </div>
          ) : calcError ? (
            <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {calcError}
            </div>
          ) : activeCalculation ? (
            <div className="space-y-4">
              {selectedRoom && isLargeBedRoom(selectedRoom) && (
                <div
                  data-testid="booking-dynamic-pricing-banner"
                  className="flex items-start gap-2 rounded-xl border border-gold-300 bg-gold-50 px-3.5 py-2.5 text-xs font-semibold text-navy-900"
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  <span>
                    {activeCalculation.pricingRuleApplied ===
                    "large_bed_2_guests_double_rate"
                      ? lbText.doubleGuestRateApplied
                      : lbText.singleGuestRateApplied}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-sand-50 p-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">{t.booking.nightsLabel}</div>
                  <div className="font-semibold text-navy-900">
                    {activeCalculation.nights}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.booking.roomsCount}</div>
                  <div className="font-semibold text-navy-900">
                    {activeCalculation.roomsCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.booking.avgPerNight}</div>
                  <div
                    data-testid="booking-avg-nightly"
                    className="font-semibold text-navy-900"
                  >
                    {formatMoney(
                      activeCalculation.averageNightlyRate,
                      activeCalculation.currency,
                      locale
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">
                    {t.booking.currencyLabel}
                  </div>
                  <div className="font-semibold text-navy-900">
                    {activeCalculation.currency}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.booking.nightlyBreakdown}
                </h3>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {activeCalculation.nightlyRates.map((n) => (
                    <div
                      key={n.date}
                      className="flex items-center justify-between rounded-lg border border-sand-200 px-3 py-2 text-xs"
                    >
                      <div>
                        <span dir="ltr" className="font-semibold text-navy-900">
                          {n.date}
                        </span>
                        <span className="ms-2 text-slate-500">
                          ({n.seasonName})
                        </span>
                      </div>
                      <span className="font-semibold text-navy-900">
                        {formatMoney(n.unitPrice, n.currency, locale)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-sand-200 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-navy-900">
                    {t.booking.estimatedTotal}
                    {calculating ? ` (${t.common.loading})` : ""}
                  </span>
                  <span
                    data-testid="booking-estimated-total"
                    className="text-2xl font-bold text-navy-900"
                  >
                    {formatMoney(
                      activeCalculation.estimatedTotal,
                      activeCalculation.currency,
                      locale
                    )}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">{t.booking.selectDatesHint}</p>
          )}

          <div className="rounded-xl border border-navy-900/10 bg-navy-900/5 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
              <ShieldCheck className="h-4 w-4 text-gold-600" />
              <span>{t.booking.processNoticeTitle}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.booking.processNoticeBody}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {t.booking.processSteps.map((step) => (
                <span
                  key={step}
                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-navy-800 border border-sand-200"
                >
                  {step}
                </span>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
