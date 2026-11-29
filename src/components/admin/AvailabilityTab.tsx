"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Trash2 } from "lucide-react";
import { SmartRoomAllocatorClient } from "@/components/hotel/SmartRoomAllocatorClient";
import { DEFAULT_HOTEL_PROFILE } from "@/config/hotel";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import { ALLOCATOR_I18N } from "@/features/rooms/allocator-i18n";
import type { RoomInventoryBlock, RoomType } from "@/types/hotel";

interface MatrixRow {
  roomTypeId: string;
  roomName: string;
  physicalInventory: number;
  availability: {
    dates: Array<{
      date: string;
      confirmedRooms: number;
      blockedRooms: number;
      availableRooms: number;
    }>;
  };
}

export function AvailabilityTab({
  rooms,
  canManage,
  lang = "en",
}: {
  rooms: RoomType[];
  canManage: boolean;
  lang?: AdminLang;
}) {
  const t = ADMIN_I18N[lang].availability;
  const today = new Date().toISOString().slice(0, 10);
  const plus10 = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(plus10);
  const [matrix, setMatrix] = useState<MatrixRow[]>([]);
  const [blocks, setBlocks] = useState<RoomInventoryBlock[]>([]);
  const [loading, setLoading] = useState(true);

  const [bRoomId, setBRoomId] = useState(rooms[0]?.id || "");
  const [bStart, setBStart] = useState(today);
  const [bEnd, setBEnd] = useState(
    new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)
  );
  const [bCount, setBCount] = useState(1);
  const [bReason, setBReason] = useState("Maintenance");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadRange(s = startDate, e = endDate) {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/availability?startDate=${s}&endDate=${e}`
      );
      const data = await res.json();
      if (res.ok && data.ok) {
        setMatrix(data.data.matrix);
        setBlocks(data.data.blocks);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateBlock(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const res = await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomTypeId: bRoomId,
        startDate: bStart,
        endDate: bEnd,
        blockedRooms: Number(bCount),
        reason: bReason,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Failed to block rooms");
      return;
    }
    setMsg(t.blockAddedMsg);
    await loadRange();
  }

  async function handleRemoveBlock(id: string) {
    await fetch(`/api/admin/availability?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadRange();
  }

  const dateColumns = matrix[0]?.availability.dates.map((d) => d.date) ?? [];

  return (
    <div className="space-y-8">
      <div className="card-hotel p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">{t.fromDate}</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-hotel"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">{t.toDate}</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input-hotel"
          />
        </div>
        <button
          type="button"
          onClick={() => loadRange(startDate, endDate)}
          className="btn-primary"
        >
          <Calendar className="h-4 w-4" /> {t.refreshBtn}
        </button>
        <p className="text-xs text-slate-500">{t.ruleNote}</p>
      </div>

      <div className="card-hotel overflow-x-auto p-4">
        {loading ? (
          <p className="p-4 text-sm text-slate-500">{t.loading}</p>
        ) : (
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-sand-200 text-slate-500">
                <th className="py-2.5 px-3 text-start min-w-[160px]">
                  {t.colRoomPhysical}
                </th>
                {dateColumns.map((d) => (
                  <th key={d} className="py-2.5 px-2 text-center font-mono">
                    {d.slice(5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {matrix.map((row) => (
                <tr key={row.roomTypeId}>
                  <td className="py-3 px-3 font-semibold text-navy-900">
                    {row.roomName}{" "}
                    <span className="text-slate-400">({row.physicalInventory})</span>
                  </td>
                  {row.availability.dates.map((cell) => {
                    const bg =
                      cell.availableRooms === 0
                        ? "bg-rose-50 text-rose-800"
                        : cell.blockedRooms > 0 || cell.confirmedRooms > 0
                          ? "bg-amber-50 text-amber-900"
                          : "bg-emerald-50 text-emerald-800";
                    return (
                      <td key={cell.date} className="p-1.5 text-center">
                        <div
                          title={`Avail: ${cell.availableRooms}, Confirmed: ${cell.confirmedRooms}, Blocked: ${cell.blockedRooms}`}
                          className={`rounded-lg px-2 py-1.5 font-semibold ${bg}`}
                        >
                          {cell.availableRooms}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {canManage && (
          <form
            onSubmit={handleCreateBlock}
            className="card-hotel p-6 space-y-4 lg:col-span-5"
          >
            <h3 className="font-serif text-xl font-semibold text-navy-900">
              {t.blockTitle}
            </h3>
            {err && (
              <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
                {err}
              </div>
            )}
            {msg && (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                {msg}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold">{t.roomType}</label>
              <select
                value={bRoomId}
                onChange={(e) => setBRoomId(e.target.value)}
                className="input-hotel"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {lang === "ar" ? r.names.ar : r.names.en}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.start}</label>
                <input
                  type="date"
                  required
                  value={bStart}
                  onChange={(e) => setBStart(e.target.value)}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.end}</label>
                <input
                  type="date"
                  required
                  value={bEnd}
                  onChange={(e) => setBEnd(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.roomsToBlock}</label>
                <input
                  type="number"
                  min={1}
                  value={bCount}
                  onChange={(e) => setBCount(Number(e.target.value))}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.reason}</label>
                <input
                  required
                  value={bReason}
                  onChange={(e) => setBReason(e.target.value)}
                  className="input-hotel"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary w-full">
              {t.addBlockBtn}
            </button>
          </form>
        )}

        <div className="card-hotel p-6 space-y-3 lg:col-span-7">
          <h3 className="font-serif text-xl font-semibold text-navy-900">
            {t.activeBlocksTitle}
          </h3>
          {blocks.length === 0 ? (
            <p className="text-sm text-slate-500">{t.noBlocks}</p>
          ) : (
            <div className="divide-y divide-sand-200">
              {blocks.map((blk) => {
                const roomObj = rooms.find((r) => r.id === blk.roomTypeId);
                const roomName =
                  (lang === "ar" ? roomObj?.names.ar : roomObj?.names.en) ||
                  blk.roomTypeId;
                return (
                  <div
                    key={blk.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-navy-900">
                        {roomName} · {blk.blockedRooms}
                      </div>
                      <div className="text-xs text-slate-500">
                        {blk.startDate} → {blk.endDate} · {blk.reason}
                      </div>
                    </div>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => handleRemoveBlock(blk.id)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-sand-200 pt-8 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-navy-900">
          {t.allocatorTitle}
        </h3>
        <SmartRoomAllocatorClient
          locale={lang}
          text={ALLOCATOR_I18N[lang]}
          whatsappNumber={DEFAULT_HOTEL_PROFILE.whatsappNumber}
          showDistributionGrid={false}
        />
      </div>
    </div>
  );
}
