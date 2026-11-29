import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import type {
  LocalizedText,
  PricingSeason,
  SeasonalRoomPrice,
} from "@/types/hotel";

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function listPricingSeasons(
  activeOnly = false
): Promise<PricingSeason[]> {
  const db = await getDb();
  const seasons = await db.query<{
    id: string;
    name: string;
    names_json: string;
    start_date: string;
    end_date: string;
    priority: number;
    is_active: number | boolean;
    notes: string | null;
  }>(
    `SELECT * FROM pricing_seasons ${activeOnly ? "WHERE is_active = 1" : ""} ORDER BY start_date ASC, priority DESC`
  );

  const prices = await db.query<{
    id: string;
    season_id: string;
    room_type_id: string;
    price_egp: number;
    price_usd: number;
  }>("SELECT * FROM seasonal_room_prices");

  const pricesBySeason = new Map<string, SeasonalRoomPrice[]>();
  for (const p of prices) {
    const list = pricesBySeason.get(p.season_id) ?? [];
    list.push({
      id: p.id,
      seasonId: p.season_id,
      roomTypeId: p.room_type_id,
      priceEgp: Number(p.price_egp),
      priceUsd: Number(p.price_usd),
    });
    pricesBySeason.set(p.season_id, list);
  }

  return seasons.map((s) => ({
    id: s.id,
    name: s.name,
    names: parseJson<LocalizedText>(s.names_json, {
      ar: s.name,
      en: s.name,
      de: s.name,
      fr: s.name,
      zh: s.name,
    }),
    startDate: s.start_date,
    endDate: s.end_date,
    priority: Number(s.priority),
    isActive: Boolean(s.is_active),
    notes: s.notes,
    prices: pricesBySeason.get(s.id) ?? [],
  }));
}

export async function createOrUpdateSeason(input: {
  id?: string;
  name: string;
  names?: Partial<LocalizedText>;
  startDate: string;
  endDate: string;
  priority: number;
  isActive: boolean;
  notes?: string | null;
  prices: Array<{ roomTypeId: string; priceEgp: number; priceUsd: number }>;
  changedBy?: string | null;
}): Promise<string> {
  const db = await getDb();
  const seasonId = input.id || `season_${crypto.randomUUID().slice(0, 8)}`;
  const names: LocalizedText = {
    ar: input.names?.ar || input.name,
    en: input.names?.en || input.name,
    de: input.names?.de || input.name,
    fr: input.names?.fr || input.name,
    zh: input.names?.zh || input.name,
  };

  await db.transaction(async (tx) => {
    if (input.isActive) {
      const overlap = await tx.queryOne<{ id: string; name: string }>(
        `SELECT id, name FROM pricing_seasons
         WHERE is_active = 1
           AND priority = $1
           AND id <> $2
           AND start_date <= $3
           AND end_date >= $4
         LIMIT 1`,
        [input.priority, seasonId, input.endDate, input.startDate]
      );
      if (overlap) {
        throw new Error(
          `Date range overlaps active season "${overlap.name}" at the same priority (${input.priority}). Adjust dates or set a higher priority.`
        );
      }
    }

    if (input.id) {
      await tx.execute(
        `UPDATE pricing_seasons
         SET name = $1, names_json = $2, start_date = $3, end_date = $4,
             priority = $5, is_active = $6, notes = $7, updated_at = CURRENT_TIMESTAMP
         WHERE id = $8`,
        [
          input.name,
          JSON.stringify(names),
          input.startDate,
          input.endDate,
          input.priority,
          input.isActive ? 1 : 0,
          input.notes ?? null,
          seasonId,
        ]
      );
    } else {
      await tx.execute(
        `INSERT INTO pricing_seasons (id, name, names_json, start_date, end_date, priority, is_active, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          seasonId,
          input.name,
          JSON.stringify(names),
          input.startDate,
          input.endDate,
          input.priority,
          input.isActive ? 1 : 0,
          input.notes ?? null,
        ]
      );
    }

    for (const p of input.prices) {
      await tx.execute(
        `INSERT INTO seasonal_room_prices (id, season_id, room_type_id, price_egp, price_usd)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (season_id, room_type_id)
         DO UPDATE SET price_egp = EXCLUDED.price_egp, price_usd = EXCLUDED.price_usd`,
        [
          `srp_${seasonId}_${p.roomTypeId}`,
          seasonId,
          p.roomTypeId,
          p.priceEgp,
          p.priceUsd,
        ]
      );
    }

    await tx.execute(
      `INSERT INTO pricing_history_logs (id, entity_type, entity_id, summary, snapshot_json, changed_by)
       VALUES ($1, 'season_rates', $2, $3, $4, $5)`,
      [
        `ph_${crypto.randomUUID().slice(0, 8)}`,
        seasonId,
        `${input.name} (${input.startDate} -> ${input.endDate})`,
        JSON.stringify({ priority: input.priority, isActive: input.isActive, prices: input.prices }),
        input.changedBy ?? null,
      ]
    );
  });

  return seasonId;
}

export async function listPricingHistory(limit = 30): Promise<
  Array<{
    id: string;
    entityType: string;
    entityId: string;
    summary: string;
    createdAt: string;
  }>
> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    entity_type: string;
    entity_id: string;
    summary: string;
    created_at: string;
  }>(
    `SELECT id, entity_type, entity_id, summary, created_at FROM pricing_history_logs ORDER BY created_at DESC LIMIT ${Math.min(100, Math.max(1, limit))}`
  );
  return rows.map((r) => ({
    id: r.id,
    entityType: r.entity_type,
    entityId: r.entity_id,
    summary: r.summary,
    createdAt: r.created_at,
  }));
}

export async function deleteSeason(seasonId: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM pricing_seasons WHERE id = $1", [seasonId]);
}
