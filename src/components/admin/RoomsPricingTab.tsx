"use client";

import React, { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { RoomImagesManager } from "@/components/admin/RoomImagesManager";
import { VERIFIED_FACILITY_KEYS } from "@/config/hotel";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import type { PricingSeason, RoomType } from "@/types/hotel";

function toUrlSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function RoomsPricingTab({
  initialRooms,
  initialSeasons,
  canEditRooms,
  canEditPricing,
  lang = "en",
  onChanged,
}: {
  initialRooms: RoomType[];
  initialSeasons: PricingSeason[];
  canEditRooms: boolean;
  canEditPricing: boolean;
  lang?: AdminLang;
  onChanged: () => void;
}) {
  const t = ADMIN_I18N[lang].roomsPricing;
  const [rooms, setRooms] = useState<RoomType[]>(initialRooms);
  const [seasons, setSeasons] = useState<PricingSeason[]>(initialSeasons);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Room editor state
  const [editingRoomId, setEditingRoomId] = useState<string | null>(
    initialRooms[0]?.id ?? null
  );
  const activeRoom = rooms.find((r) => r.id === editingRoomId) ?? null;

  const [rSlug, setRSlug] = useState(activeRoom?.slug || "");
  const [rNameEn, setRNameEn] = useState(activeRoom?.names.en || "");
  const [rNameAr, setRNameAr] = useState(activeRoom?.names.ar || "");
  const [rNameDe, setRNameDe] = useState(activeRoom?.names.de || "");
  const [rNameFr, setRNameFr] = useState(activeRoom?.names.fr || "");
  const [rNameZh, setRNameZh] = useState(activeRoom?.names.zh || "");
  const [rDescEn, setRDescEn] = useState(activeRoom?.descriptions.en || "");
  const [rDescAr, setRDescAr] = useState(activeRoom?.descriptions.ar || "");
  const [rBedsEn, setRBedsEn] = useState(activeRoom?.bedConfigs.en || "");
  const [rBedsAr, setRBedsAr] = useState(activeRoom?.bedConfigs.ar || "");
  const [rInventory, setRInventory] = useState(activeRoom?.physicalInventory ?? 2);
  const [rMaxAdults, setRMaxAdults] = useState(activeRoom?.maxAdults ?? 2);
  const [rMaxChildren, setRMaxChildren] = useState(activeRoom?.maxChildren ?? 0);
  const [rMaxOcc, setRMaxOcc] = useState(activeRoom?.maxOccupancy ?? 2);
  const [rSizeSqm, setRSizeSqm] = useState(activeRoom?.sizeSqm ?? 24);
  const [rAllowCouple, setRAllowCouple] = useState(
    activeRoom?.allowCoupleSharedBed ?? false
  );
  const [rSlugManual, setRSlugManual] = useState(Boolean(activeRoom));
  const [rDefaultEgp, setRDefaultEgp] = useState(activeRoom?.defaultPriceEgp ?? 1000);
  const [rDefaultUsd, setRDefaultUsd] = useState(activeRoom?.defaultPriceUsd ?? 30);
  const [rGroupDiscount, setRGroupDiscount] = useState(
    activeRoom?.groupDiscountPct ?? 0
  );
  const [rIsActive, setRIsActive] = useState(activeRoom?.isActive ?? true);
  const [rFacilities, setRFacilities] = useState<string[]>(
    activeRoom?.facilities ?? ["free_wifi", "air_conditioning", "private_bathroom"]
  );
  const [savingRoom, setSavingRoom] = useState(false);

  const totalUnits = rooms.reduce((sum, r) => sum + r.physicalInventory, 0);
  const totalCapacity = rooms.reduce(
    (sum, r) => sum + r.physicalInventory * r.maxOccupancy,
    0
  );

  // Season editor state
  const [editingSeasonId, setEditingSeasonId] = useState<string | null>(
    initialSeasons[0]?.id ?? null
  );
  const activeSeason = seasons.find((s) => s.id === editingSeasonId) ?? null;
  const [sName, setSName] = useState(activeSeason?.name || "");
  const [sStart, setSStart] = useState(activeSeason?.startDate || "2027-05-01");
  const [sEnd, setSEnd] = useState(activeSeason?.endDate || "2027-08-31");
  const [sPriority, setSPriority] = useState(activeSeason?.priority ?? 10);
  const [sActive, setSActive] = useState(activeSeason?.isActive ?? true);
  const [sRates, setSRates] = useState<
    Record<string, { egp: number; usd: number }>
  >(() => {
    const map: Record<string, { egp: number; usd: number }> = {};
    for (const r of initialRooms) {
      const sp = activeSeason?.prices.find((p) => p.roomTypeId === r.id);
      map[r.id] = {
        egp: sp?.priceEgp ?? r.defaultPriceEgp,
        usd: sp?.priceUsd ?? r.defaultPriceUsd,
      };
    }
    return map;
  });
  const [priceHistory, setPriceHistory] = useState<
    Array<{ id: string; summary: string; createdAt: string }>
  >([]);
  const [previewRoomId, setPreviewRoomId] = useState(initialRooms[0]?.id ?? "");
  const [previewNights, setPreviewNights] = useState(2);
  const [previewRooms, setPreviewRooms] = useState(1);

  function loadRoomIntoForm(r: RoomType | null) {
    setEditingRoomId(r?.id ?? null);
    setRSlugManual(Boolean(r));
    setRSlug(r?.slug ?? "");
    setRNameEn(r?.names.en ?? "");
    setRNameAr(r?.names.ar ?? "");
    setRNameDe(r?.names.de ?? "");
    setRNameFr(r?.names.fr ?? "");
    setRNameZh(r?.names.zh ?? "");
    setRDescEn(r?.descriptions.en ?? "");
    setRDescAr(r?.descriptions.ar ?? "");
    setRBedsEn(r?.bedConfigs.en ?? "1 Large Bed");
    setRBedsAr(r?.bedConfigs.ar ?? "1 سرير كبير");
    setRInventory(r?.physicalInventory ?? 1);
    setRMaxAdults(r?.maxAdults ?? 2);
    setRMaxChildren(r?.maxChildren ?? 0);
    setRMaxOcc(r?.maxOccupancy ?? 2);
    setRSizeSqm(r?.sizeSqm ?? 24);
    setRAllowCouple(r?.allowCoupleSharedBed ?? false);
    setRDefaultEgp(r?.defaultPriceEgp ?? 1000);
    setRDefaultUsd(r?.defaultPriceUsd ?? 30);
    setRGroupDiscount(r?.groupDiscountPct ?? 0);
    setRIsActive(r?.isActive ?? true);
    setRFacilities(
      r?.facilities ?? ["free_wifi", "air_conditioning", "private_bathroom"]
    );
  }

  function loadSeasonIntoForm(s: PricingSeason | null, currentRooms: RoomType[]) {
    setEditingSeasonId(s?.id ?? null);
    setSName(s?.name ?? "");
    setSStart(s?.startDate ?? "2027-05-01");
    setSEnd(s?.endDate ?? "2027-08-31");
    setSPriority(s?.priority ?? 10);
    setSActive(s?.isActive ?? true);
    const map: Record<string, { egp: number; usd: number }> = {};
    for (const r of currentRooms) {
      const sp = s?.prices.find((p) => p.roomTypeId === r.id);
      map[r.id] = {
        egp: sp?.priceEgp ?? r.defaultPriceEgp,
        usd: sp?.priceUsd ?? r.defaultPriceUsd,
      };
    }
    setSRates(map);
  }

  async function reloadData(selectRoomId?: string) {
    const [rRes, sRes] = await Promise.all([
      fetch("/api/admin/rooms"),
      fetch("/api/admin/seasons"),
    ]);
    const rJson = await rRes.json();
    const sJson = await sRes.json();
    const freshRooms: RoomType[] = rJson.ok ? rJson.data.rooms : rooms;
    const freshSeasons: PricingSeason[] = sJson.ok ? sJson.data.seasons : seasons;
    if (rJson.ok) setRooms(freshRooms);
    if (sJson.ok) {
      setSeasons(freshSeasons);
      if (Array.isArray(sJson.data.history)) {
        setPriceHistory(sJson.data.history);
      }
    }

    if (selectRoomId) {
      const target = freshRooms.find((rm) => rm.id === selectRoomId) ?? null;
      if (target) loadRoomIntoForm(target);
    }

    const activeS =
      freshSeasons.find((s) => s.id === editingSeasonId) ?? freshSeasons[0] ?? null;
    loadSeasonIntoForm(activeS, freshRooms);
    onChanged();
  }

  async function handleQuickInventoryChange(room: RoomType, delta: number) {
    if (!canEditRooms) return;
    const nextCount = Math.max(0, Math.min(200, room.physicalInventory + delta));
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "adjust_inventory",
        roomTypeId: room.id,
        physicalInventory: nextCount,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Failed to update inventory");
      return;
    }
    if (editingRoomId === room.id) {
      setRInventory(nextCount);
    }
    setMsg(t.inventoryUpdatedMsg);
    await reloadData();
  }

  async function handleSaveRoom(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);

    const safeEnName = (rNameEn || rNameAr).trim();
    const safeArName = (rNameAr || rNameEn).trim();
    const candidateSlug =
      toUrlSlug(rSlug) ||
      toUrlSlug(safeEnName) ||
      `room-${Date.now().toString(36).slice(-5)}`;
    const maxOccSafe = Math.max(1, Number(rMaxOcc), Number(rMaxAdults));
    const wasNew = !editingRoomId;

    setSavingRoom(true);
    try {
      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingRoomId || undefined,
          slug: candidateSlug,
          sortOrder: activeRoom?.sortOrder ?? rooms.length + 1,
          isActive: rIsActive,
          physicalInventory: Math.max(0, Number(rInventory)),
          maxAdults: Math.max(1, Number(rMaxAdults)),
          maxChildren: Math.max(0, Number(rMaxChildren)),
          maxOccupancy: maxOccSafe,
          allowCoupleSharedBed: rAllowCouple,
          sizeSqm: Number(rSizeSqm) > 4 ? Number(rSizeSqm) : null,
          names: {
            ar: safeArName,
            en: safeEnName,
            de: (rNameDe || safeEnName).trim(),
            fr: (rNameFr || safeEnName).trim(),
            zh: (rNameZh || safeEnName).trim(),
          },
          shortDescriptions: {
            ar: (rDescAr || safeArName).trim(),
            en: (rDescEn || safeEnName).trim(),
            de: (rDescEn || safeEnName).trim(),
            fr: (rDescEn || safeEnName).trim(),
            zh: (rDescEn || safeEnName).trim(),
          },
          descriptions: {
            ar: (rDescAr || safeArName).trim(),
            en: (rDescEn || safeEnName).trim(),
            de: (rDescEn || safeEnName).trim(),
            fr: (rDescEn || safeEnName).trim(),
            zh: (rDescEn || safeEnName).trim(),
          },
          bedConfigs: {
            ar: (rBedsAr || rBedsEn || "1 سرير").trim(),
            en: (rBedsEn || rBedsAr || "1 Bed").trim(),
            de: (rBedsEn || rBedsAr || "1 Bed").trim(),
            fr: (rBedsEn || rBedsAr || "1 Bed").trim(),
            zh: (rBedsEn || rBedsAr || "1 Bed").trim(),
          },
          facilities: rFacilities,
          defaultPriceEgp: Number(rDefaultEgp),
          defaultPriceUsd: Number(rDefaultUsd),
          groupDiscountPct: Number(rGroupDiscount || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErr(data.error || "Failed to save room");
        return;
      }
      const savedId = data.data?.id as string | undefined;
      setMsg(wasNew ? t.createdRoomMsg : t.savedRoomMsg);
      await reloadData(savedId);
    } finally {
      setSavingRoom(false);
    }
  }

  async function handleDeleteRoom(roomId: string) {
    setErr(null);
    setMsg(null);
    const res = await fetch(`/api/admin/rooms?id=${encodeURIComponent(roomId)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Cannot delete room");
      return;
    }
    setMsg(t.deletedRoomMsg);
    loadRoomIntoForm(null);
    await reloadData();
  }

  async function handleSaveSeason(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const prices = rooms.map((r) => ({
      roomTypeId: r.id,
      priceEgp: Number(sRates[r.id]?.egp ?? r.defaultPriceEgp),
      priceUsd: Number(sRates[r.id]?.usd ?? r.defaultPriceUsd),
    }));

    const res = await fetch("/api/admin/seasons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingSeasonId || undefined,
        name: sName,
        startDate: sStart,
        endDate: sEnd,
        priority: Number(sPriority),
        isActive: sActive,
        prices,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Failed to save pricing season");
      return;
    }
    setMsg(t.savedSeasonMsg);
    await reloadData();
  }

  return (
    <div className="space-y-10">
      {(msg || err) && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            err ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {err || msg}
        </div>
      )}

      {/* Dynamic Rooms Management */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              {t.roomCategoriesTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {t.summaryTypesLabel} <strong>{rooms.length}</strong> · {t.summaryUnitsLabel}{" "}
              <strong>{totalUnits}</strong> · {t.summaryCapacityLabel}{" "}
              <strong>{totalCapacity}</strong>
            </p>
          </div>
          {canEditRooms && (
            <button
              type="button"
              data-testid="add-new-room-btn"
              onClick={() => loadRoomIntoForm(null)}
              className="btn-gold !py-2 !px-4 !text-xs"
            >
              <Plus className="h-4 w-4" /> {t.newRoomBtn}
            </button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {rooms.map((r) => (
              <div
                key={r.id}
                onClick={() => loadRoomIntoForm(r)}
                className={`cursor-pointer rounded-xl border p-3.5 transition ${
                  editingRoomId === r.id
                    ? "border-navy-900 bg-sand-50 ring-1 ring-navy-900/20"
                    : "border-sand-200 bg-white hover:bg-sand-50/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <strong className="text-sm text-navy-900 block">
                      {lang === "ar" ? r.names.ar : r.names.en}
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      {r.maxOccupancy} {lang === "ar" ? "أفراد" : "guests"} · {r.defaultPriceEgp} EGP / ${r.defaultPriceUsd} USD
                    </span>
                  </div>
                  {canEditRooms ? (
                    <div
                      className="inline-flex items-center gap-1 rounded-lg border border-sand-200 bg-white px-1.5 py-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label="Decrease rooms"
                        onClick={() => handleQuickInventoryChange(r, -1)}
                        disabled={r.physicalInventory <= 0}
                        className="rounded p-0.5 text-slate-600 hover:bg-sand-100 disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span
                        data-testid={`room-inv-${r.slug}`}
                        className="min-w-[1.5rem] text-center text-xs font-bold text-navy-900"
                      >
                        {r.physicalInventory}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase rooms"
                        onClick={() => handleQuickInventoryChange(r, 1)}
                        className="rounded p-0.5 text-navy-900 hover:bg-sand-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">
                      {t.inventoryLabel}: {r.physicalInventory}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveRoom}
            className="card-hotel p-6 space-y-4 lg:col-span-8"
          >
            <div
              className={`rounded-xl border px-4 py-2.5 text-xs ${
                editingRoomId
                  ? "border-sand-200 bg-sand-50 text-navy-900"
                  : "border-gold-300 bg-gold-50 text-navy-900"
              }`}
            >
              <div className="font-bold">
                {editingRoomId
                  ? `${t.editingModeLabel} ${lang === "ar" ? activeRoom?.names.ar : activeRoom?.names.en}`
                  : t.creatingModeLabel}
              </div>
              {!editingRoomId && (
                <p className="mt-0.5 text-slate-600">{t.creatingHint}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.nameAr}</label>
                <input
                  required
                  dir="rtl"
                  placeholder="مثلاً: جناح ديلوكس مطل"
                  disabled={!canEditRooms}
                  value={rNameAr}
                  onChange={(e) => setRNameAr(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.nameEn}</label>
                <input
                  placeholder="e.g. Deluxe Suite"
                  disabled={!canEditRooms}
                  value={rNameEn}
                  onChange={(e) => {
                    const nextEn = e.target.value;
                    setRNameEn(nextEn);
                    if (!editingRoomId && !rSlugManual) {
                      setRSlug(toUrlSlug(nextEn));
                    }
                  }}
                  className="input-hotel"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.slug}</label>
                <input
                  dir="ltr"
                  placeholder="auto-generated-from-name"
                  disabled={!canEditRooms}
                  value={rSlug}
                  onChange={(e) => {
                    setRSlugManual(true);
                    setRSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                  className="input-hotel"
                />
              </div>
              <div className="flex flex-wrap items-end gap-4 pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    disabled={!canEditRooms}
                    checked={rIsActive}
                    onChange={(e) => setRIsActive(e.target.checked)}
                  />
                  {t.activePublicly}
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    disabled={!canEditRooms}
                    checked={rAllowCouple}
                    onChange={(e) => setRAllowCouple(e.target.checked)}
                  />
                  {lang === "ar" ? "يُسمح بزوجين على سرير واحد" : "Couple Shared Bed (2 max)"}
                </label>
                {editingRoomId && canEditRooms && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRoom(editingRoomId)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {t.deleteBtn}
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.bedsAr}</label>
                <input
                  dir="rtl"
                  disabled={!canEditRooms}
                  value={rBedsAr}
                  onChange={(e) => setRBedsAr(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.bedsEn}</label>
                <input
                  disabled={!canEditRooms}
                  value={rBedsEn}
                  onChange={(e) => setRBedsEn(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.nameDe}</label>
                <input
                  disabled={!canEditRooms}
                  value={rNameDe}
                  onChange={(e) => setRNameDe(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.nameFr}</label>
                <input
                  disabled={!canEditRooms}
                  value={rNameFr}
                  onChange={(e) => setRNameFr(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.nameZh}</label>
                <input
                  disabled={!canEditRooms}
                  value={rNameZh}
                  onChange={(e) => setRNameZh(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.physicalRooms}
                </label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  disabled={!canEditRooms}
                  value={rInventory}
                  onChange={(e) => setRInventory(Number(e.target.value))}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.maxGuests}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  disabled={!canEditRooms}
                  value={rMaxOcc}
                  onChange={(e) => {
                    const val = Math.max(1, Number(e.target.value));
                    setRMaxOcc(val);
                    if (rMaxAdults > val) setRMaxAdults(val);
                  }}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.maxAdults}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  disabled={!canEditRooms}
                  value={rMaxAdults}
                  onChange={(e) => {
                    const val = Math.max(1, Number(e.target.value));
                    setRMaxAdults(val);
                    if (val > rMaxOcc) setRMaxOcc(val);
                  }}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.maxChildren}
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  disabled={!canEditRooms}
                  value={rMaxChildren}
                  onChange={(e) => setRMaxChildren(Math.max(0, Number(e.target.value)))}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.defaultEgp}
                </label>
                <input
                  type="number"
                  min={1}
                  disabled={!canEditRooms}
                  value={rDefaultEgp}
                  onChange={(e) => setRDefaultEgp(Number(e.target.value))}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.defaultUsd}
                </label>
                <input
                  type="number"
                  min={1}
                  disabled={!canEditRooms}
                  value={rDefaultUsd}
                  onChange={(e) => setRDefaultUsd(Number(e.target.value))}
                  className="input-hotel"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.sizeSqm}</label>
                <input
                  type="number"
                  min={5}
                  max={500}
                  disabled={!canEditRooms}
                  value={rSizeSqm}
                  onChange={(e) => setRSizeSqm(Number(e.target.value))}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {lang === "ar" ? "خصم المجموعات (% عند 3+ غرف)" : "Group Discount % (3+ rms)"}
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  disabled={!canEditRooms}
                  value={rGroupDiscount}
                  onChange={(e) => setRGroupDiscount(Math.max(0, Math.min(50, Number(e.target.value))))}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.descEn}
                </label>
                <textarea
                  rows={2}
                  disabled={!canEditRooms}
                  value={rDescEn}
                  onChange={(e) => setRDescEn(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.descAr}
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  disabled={!canEditRooms}
                  value={rDescAr}
                  onChange={(e) => setRDescAr(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold">
                {t.facilities}
              </span>
              <div className="flex flex-wrap gap-2">
                {VERIFIED_FACILITY_KEYS.map((fk) => (
                  <label
                    key={fk}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sand-200 px-2.5 py-1 text-xs"
                  >
                    <input
                      type="checkbox"
                      disabled={!canEditRooms}
                      checked={rFacilities.includes(fk)}
                      onChange={(e) =>
                        setRFacilities((prev) =>
                          e.target.checked
                            ? [...prev, fk]
                            : prev.filter((x) => x !== fk)
                        )
                      }
                    />
                    {fk}
                  </label>
                ))}
              </div>
            </div>

            {!editingRoomId && canEditRooms && (
              <p className="text-xs text-slate-500">{t.savePhotosHint}</p>
            )}

            {canEditRooms && (
              <button
                type="submit"
                disabled={savingRoom}
                data-testid="save-room-btn"
                className="btn-primary disabled:opacity-60"
              >
                {editingRoomId ? t.saveRoomBtn : t.createRoomBtn}
              </button>
            )}
          </form>
        </div>

        <RoomImagesManager
          rooms={rooms}
          selectedRoomId={editingRoomId}
          onSelectRoom={(r) => loadRoomIntoForm(r)}
          lang={lang}
          canEdit={canEditRooms}
          onChanged={() => reloadData(editingRoomId || undefined)}
          onMessage={(m) => {
            setErr(null);
            setMsg(m);
          }}
          onError={(e) => {
            setMsg(null);
            setErr(e);
          }}
        />
      </section>

      {/* Seasonal Pricing Matrix */}
      <section className="space-y-4 border-t border-sand-200 pt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {t.seasonsTitle}
          </h2>
          {canEditPricing && (
            <button
              type="button"
              onClick={() => loadSeasonIntoForm(null, rooms)}
              className="btn-outline !py-1.5 !text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> {t.newSeasonBtn}
            </button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {seasons.map((s) => (
              <div
                key={s.id}
                onClick={() => loadSeasonIntoForm(s, rooms)}
                className={`cursor-pointer rounded-xl border p-3.5 transition ${
                  editingSeasonId === s.id
                    ? "border-navy-900 bg-sand-50"
                    : "border-sand-200 bg-white hover:bg-sand-50/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-navy-900">
                    {lang === "ar" ? s.names.ar || s.name : s.name}
                  </strong>
                  <span className="text-[11px] font-semibold text-gold-700">
                    {s.isActive ? t.active : t.inactive}
                  </span>
                </div>
                <div dir="ltr" className="mt-1 text-xs text-slate-500">
                  {s.startDate} → {s.endDate}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveSeason}
            className="card-hotel p-6 space-y-4 lg:col-span-8"
          >
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">
                  {t.seasonName}
                </label>
                <input
                  required
                  disabled={!canEditPricing}
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.startDate}
                </label>
                <input
                  type="date"
                  required
                  disabled={!canEditPricing}
                  value={sStart}
                  onChange={(e) => setSStart(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {t.endDate}
                </label>
                <input
                  type="date"
                  required
                  disabled={!canEditPricing}
                  value={sEnd}
                  onChange={(e) => setSEnd(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  disabled={!canEditPricing}
                  checked={sActive}
                  onChange={(e) => setSActive(e.target.checked)}
                />
                {t.seasonActive}
              </label>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">{t.priority}</span>
                <input
                  type="number"
                  disabled={!canEditPricing}
                  value={sPriority}
                  onChange={(e) => setSPriority(Number(e.target.value))}
                  className="input-hotel !w-20 !py-1"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-sand-200 text-xs text-slate-500">
                    <th className="py-2 text-start">{t.colRoom}</th>
                    <th className="py-2 text-start">{t.colEgp}</th>
                    <th className="py-2 text-start">{t.colUsd}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-100">
                  {rooms.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 font-medium text-navy-900">
                        {lang === "ar" ? r.names.ar : r.names.en}
                      </td>
                      <td className="py-2 pe-3">
                        <input
                          type="number"
                          min={1}
                          disabled={!canEditPricing}
                          data-testid={`season-egp-${r.slug}`}
                          value={sRates[r.id]?.egp ?? r.defaultPriceEgp}
                          onChange={(e) =>
                            setSRates((prev) => ({
                              ...prev,
                              [r.id]: {
                                egp: Number(e.target.value),
                                usd: prev[r.id]?.usd ?? r.defaultPriceUsd,
                              },
                            }))
                          }
                          className="input-hotel !py-1.5"
                        />
                      </td>
                      <td className="py-2">
                        <input
                          type="number"
                          min={1}
                          disabled={!canEditPricing}
                          data-testid={`season-usd-${r.slug}`}
                          value={sRates[r.id]?.usd ?? r.defaultPriceUsd}
                          onChange={(e) =>
                            setSRates((prev) => ({
                              ...prev,
                              [r.id]: {
                                egp: prev[r.id]?.egp ?? r.defaultPriceEgp,
                                usd: Number(e.target.value),
                              },
                            }))
                          }
                          className="input-hotel !py-1.5"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {canEditPricing && (
              <button
                type="submit"
                data-testid="save-season-btn"
                className="btn-gold"
              >
                {t.saveSeasonBtn}
              </button>
            )}

            {/* Live Price Preview Calculator before publishing */}
            <div className="rounded-xl border border-sand-200 bg-sand-50 p-4 space-y-2 text-xs">
              <div className="font-bold text-navy-900">
                {lang === "ar" ? "معاينة السعر النهائي للموسم الحالي:" : "Final Stay Price Preview:"}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={previewRoomId}
                  onChange={(e) => setPreviewRoomId(e.target.value)}
                  className="input-hotel !w-auto !py-1 !text-xs"
                >
                  {rooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {lang === "ar" ? rm.names.ar : rm.names.en}
                    </option>
                  ))}
                </select>
                <span>×</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={previewNights}
                  onChange={(e) => setPreviewNights(Math.max(1, Number(e.target.value) || 1))}
                  className="input-hotel !w-16 !py-1 !text-xs"
                />
                <span>{lang === "ar" ? "ليلة" : "night(s)"} ×</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={previewRooms}
                  onChange={(e) => setPreviewRooms(Math.max(1, Number(e.target.value) || 1))}
                  className="input-hotel !w-16 !py-1 !text-xs"
                />
                <span>{lang === "ar" ? "غرفة" : "room(s)"} =</span>
                <strong className="text-navy-900">
                  {((sRates[previewRoomId]?.egp ?? 0) * previewNights * previewRooms).toLocaleString()} EGP / $
                  {((sRates[previewRoomId]?.usd ?? 0) * previewNights * previewRooms).toLocaleString()} USD
                </strong>
              </div>
            </div>

            {priceHistory.length > 0 && (
              <div className="rounded-xl border border-sand-200 p-3 text-xs space-y-1">
                <div className="font-bold text-navy-900">
                  {lang === "ar" ? "سجل تعديلات الأسعار السابقة" : "Recent Pricing Rate History"}
                </div>
                {priceHistory.slice(0, 5).map((ph) => (
                  <div key={ph.id} className="flex justify-between text-slate-600">
                    <span>{ph.summary}</span>
                    <span className="text-slate-400">{ph.createdAt}</span>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
