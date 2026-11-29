import crypto from "node:crypto";
import { DEFAULT_HOTEL_PROFILE } from "@/config/hotel";
import { recordAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import type {
  ContentVersionStatus,
  SiteContentVersion,
  StaffUser,
  VisualSiteContent,
} from "@/types/hotel";

interface VersionRow {
  id: string;
  version_number: number;
  label: string;
  status: ContentVersionStatus;
  content_json: string;
  created_by: string | null;
  approved_by: string | null;
  published_at: string | null;
  created_at: string;
}

export const FALLBACK_VISUAL_CONTENT: VisualSiteContent = {
  heroEyebrow: {
    ar: "وسط البلد • أسوان، مصر",
    en: "Downtown • Aswan, Egypt",
    de: "Zentrum • Assuan, Ägypten",
    fr: "Centre-ville • Assouan, Égypte",
    zh: "市中心 • 埃及阿斯旺",
  },
  heroTitle: {
    ar: "إقامة هادئة وأصيلة في قلب مدينة أسوان",
    en: "Boutique Comfort & Genuine Warmth in Downtown Aswan",
    de: "Boutique-Komfort & herzliche Gastfreundschaft in Assuan",
    fr: "Confort boutique et accueil chaleureux au cœur d'Assouan",
    zh: "阿斯旺市中心的舒适精品住宿体验",
  },
  heroSubtitle: {
    ar: "غرف مكيفة بحمامات خاصة وخدمة استقبال على مدار 24 ساعة على بُعد خطوات من معالم وسط البلد ومحطة قطار أسوان.",
    en: "Air-conditioned rooms with private bathrooms, 24-hour reception, and effortless access to Aswan's Nile Corniche, railway station, and Nubian heritage.",
    de: "Klimatisierte Zimmer mit eigenem Bad, 24-Stunden-Rezeption und zentrale Lage nahe Nil-Corniche und Bahnhof.",
    fr: "Chambres climatisées avec salle de bain privative, réception 24h/24 et accès immédiat à la gare et aux marchés d'Assouan.",
    zh: "配备空调和独立卫浴的客房、24 小时前台服务，步行即可便捷前往市中心街道与阿斯旺火车站。",
  },
  aboutStory: {
    ar: "يقع فندق الكيلاني في قلب وسط مدينة أسوان بشارع الكيلاني (الشارع الجديد)، ويقدم للزوار من مصر ومختلف دول العالم إقامة هادئة ومكيفة مع حمامات خاصة، واستقبال يعمل على مدار 24 ساعة، وتنظيف يومي، وسهولة الوصول إلى محطة القطار والأسواق وكورنيش النيل.",
    en: "Located on El Keylany Street (New Street) in Downtown Aswan, Keylany Hotel Aswan welcomes Egyptian families and international travelers with air-conditioned private rooms, 24-hour reception care, daily housekeeping, and effortless proximity to Aswan's railway station, markets, and Nile Corniche.",
    de: "Im Herzen von Assuan gelegen, bietet das Keylany Hotel klimatisierten Komfort, 24-Stunden-Service und direkte Nähe zum Bahnhof.",
    fr: "Situé au cœur d'Assouan, le Keylany Hotel propose des chambres climatisées, une réception 24h/24 et un accès facile à la gare.",
    zh: "阿斯旺凯拉尼酒店地处市中心核心地段，提供空调独立卫浴客房、24 小时前台接待与便捷交通。",
  },
  servicesIntro: {
    ar: "نحرص على تقديم الأساسيات الموثوقة لرحلة مريحة وآمنة في أسوان.",
    en: "Essential comforts delivered reliably for a restful stay in Aswan.",
    de: "Verlässlicher Komfort für Ihren Aufenthalt in Assuan.",
    fr: "L'essentiel d'un séjour serein à Assouan.",
    zh: "为您提供可靠、整洁、贴心的阿斯旺市中心住宿保障。",
  },
  promotionalBanner: DEFAULT_HOTEL_PROFILE.promotionBanner!,
  promotionalActive: false,
  contactPhone: DEFAULT_HOTEL_PROFILE.phone,
  contactEmail: DEFAULT_HOTEL_PROFILE.email,
  heroImageUrl: "/images/hotel/hero-placeholder.svg",
};

function mapVersion(row: VersionRow): SiteContentVersion {
  return {
    id: row.id,
    versionNumber: Number(row.version_number),
    label: row.label,
    status: row.status,
    content: {
      ...FALLBACK_VISUAL_CONTENT,
      ...(JSON.parse(row.content_json) as Partial<VisualSiteContent>),
    },
    createdBy: row.created_by,
    approvedBy: row.approved_by,
    publishedAt: row.published_at,
    createdAt: row.created_at,
  };
}

export async function listSiteContentVersions(): Promise<SiteContentVersion[]> {
  const db = await getDb();
  const rows = await db.query<VersionRow>(
    "SELECT * FROM site_content_versions ORDER BY version_number DESC"
  );
  return rows.map(mapVersion);
}

export async function getPublishedSiteContent(): Promise<VisualSiteContent> {
  const db = await getDb();
  const row = await db.queryOne<VersionRow>(
    "SELECT * FROM site_content_versions WHERE status = 'published' ORDER BY version_number DESC LIMIT 1"
  );
  return row ? mapVersion(row).content : FALLBACK_VISUAL_CONTENT;
}

export async function getSiteContentVersionById(
  id: string
): Promise<SiteContentVersion | null> {
  const db = await getDb();
  const row = await db.queryOne<VersionRow>(
    "SELECT * FROM site_content_versions WHERE id = $1",
    [id]
  );
  return row ? mapVersion(row) : null;
}

export async function saveContentDraft(
  label: string,
  content: VisualSiteContent,
  actor: StaffUser
): Promise<SiteContentVersion> {
  const db = await getDb();
  const maxRow = await db.queryOne<{ max_ver: number | null }>(
    "SELECT MAX(version_number) as max_ver FROM site_content_versions"
  );
  const nextNumber = Number(maxRow?.max_ver ?? 0) + 1;
  const id = `ver_${crypto.randomUUID().slice(0, 8)}`;

  await db.execute(
    `INSERT INTO site_content_versions (id, version_number, label, status, content_json, created_by)
     VALUES ($1,$2,$3,'draft',$4,$5)`,
    [id, nextNumber, label, JSON.stringify(content), actor.id]
  );

  await recordAuditLog(db, actor, "cms_version.draft", "site_content_version", id, {
    versionNumber: nextNumber,
    label,
  });

  const created = await getSiteContentVersionById(id);
  if (!created) throw new Error("Failed to read created draft version");
  return created;
}

export async function publishSiteContentVersion(
  versionId: string,
  actor: StaffUser
): Promise<SiteContentVersion> {
  const db = await getDb();

  await db.transaction(async (tx) => {
    const target = await tx.queryOne<VersionRow>(
      "SELECT * FROM site_content_versions WHERE id = $1",
      [versionId]
    );
    if (!target) throw new Error("Content version not found");

    // Archive currently published versions and promote target
    await tx.execute(
      `UPDATE site_content_versions SET status = 'archived' WHERE status = 'published'`
    );
    await tx.execute(
      `UPDATE site_content_versions
       SET status = 'published', approved_by = $1, published_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [actor.id, versionId]
    );

    const parsed = JSON.parse(target.content_json) as VisualSiteContent;
    const currentSettingsRow = await tx.queryOne<{ value_json: string }>(
      "SELECT value_json FROM site_settings WHERE key = 'hotel_profile'"
    );
    const currentProfile = currentSettingsRow
      ? JSON.parse(currentSettingsRow.value_json)
      : DEFAULT_HOTEL_PROFILE;

    // Sync strictly non-pricing, non-booking display metadata into hotel_profile
    const nextProfile = {
      ...currentProfile,
      phone: parsed.contactPhone || currentProfile.phone,
      email: parsed.contactEmail || currentProfile.email,
      promotionActive: Boolean(parsed.promotionalActive),
      promotionBanner: parsed.promotionalBanner || currentProfile.promotionBanner,
    };

    await tx.execute(
      `INSERT INTO site_settings (key, value_json, updated_by, updated_at)
       VALUES ('hotel_profile', $1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (key) DO UPDATE SET
         value_json = EXCLUDED.value_json,
         updated_by = EXCLUDED.updated_by,
         updated_at = CURRENT_TIMESTAMP`,
      [JSON.stringify(nextProfile), actor.id]
    );

    await recordAuditLog(
      tx,
      actor,
      "cms_version.publish",
      "site_content_version",
      versionId,
      { versionNumber: target.version_number, label: target.label }
    );
  });

  const published = await getSiteContentVersionById(versionId);
  if (!published) throw new Error("Published version missing");
  return published;
}
