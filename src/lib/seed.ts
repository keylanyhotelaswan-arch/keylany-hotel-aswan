import { DEFAULT_HOTEL_PROFILE } from "@/config/hotel";
import { hashPassword } from "@/lib/auth";
import type { DbAdapter } from "@/lib/db";

export async function seedDatabaseIfEmpty(db: DbAdapter): Promise<void> {
  const existingRoom = await db.queryOne<{ id: string }>(
    "SELECT id FROM room_types LIMIT 1"
  );
  if (!existingRoom) {
    await seedInitialCoreData(db);
  }
  await ensureRoomSchemaAndUpdates(db);
  await seedCmsAndMediaIfEmpty(db);
}

async function ensureRoomSchemaAndUpdates(db: DbAdapter): Promise<void> {
  if (db.driver === "sqlite") {
    const roomCols = await db.query<{ name: string }>("PRAGMA table_info(room_types)");
    if (!roomCols.some((c) => c.name === "allow_couple_shared_bed")) {
      await db.execute(
        "ALTER TABLE room_types ADD COLUMN allow_couple_shared_bed INTEGER NOT NULL DEFAULT 0"
      );
    }
    const bkCols = await db.query<{ name: string }>("PRAGMA table_info(booking_requests)");
    if (!bkCols.some((c) => c.name === "couple_shared_bed")) {
      await db.execute(
        "ALTER TABLE booking_requests ADD COLUMN couple_shared_bed INTEGER NOT NULL DEFAULT 0"
      );
    }
  } else {
    await db.execute(
      "ALTER TABLE room_types ADD COLUMN IF NOT EXISTS allow_couple_shared_bed INTEGER NOT NULL DEFAULT 0"
    );
    await db.execute(
      "ALTER TABLE booking_requests ADD COLUMN IF NOT EXISTS couple_shared_bed INTEGER NOT NULL DEFAULT 0"
    );
  }

  // Apply current physical hotel inventory & Large Bed naming once (preserving future Admin changes)
  const migrationDone = await db.queryOne<{ key: string }>(
    "SELECT key FROM site_settings WHERE key = 'migration_real_inventory_v25'"
  );
  if (!migrationDone) {
    const largeNames = {
      ar: "غرفة لارج بيد",
      en: "Large Bed Room",
      de: "Zimmer mit großem Bett (Large Bed)",
      fr: "Chambre Grand Lit (Large Bed)",
      zh: "大床房 (Large Bed Room)",
    };
    const largeShort = {
      ar: "غرفة لارج بيد مريحة لفرد واحد (900 ج.م) أو زوجين على سرير واحد (بسعر الغرفة الدبل).",
      en: "Comfortable Large Bed Room: 900 EGP/night for 1 guest, or Double Room rate for 2 guests (married couple).",
      de: "Komfortables Zimmer mit großem Bett: 900 EGP für 1 Gast oder Doppelzimmerpreis für 2 Gäste (Ehepaar).",
      fr: "Chambre Grand Lit confortable : 900 EGP pour 1 personne ou tarif Chambre Double pour 2 personnes.",
      zh: "舒适大床房：1位宾客900 EGP/晚，2位宾客（夫妻）自动按双人间价格计费。",
    };
    const largeDesc = {
      ar: "غرفة لارج بيد هادئة ومكيفة بسرير كبير مريح، مناسبة لفرد واحد بسعر 900 ج.م/ليلة أو لزوج وزوجته على نفس السرير بسعر الغرفة الدبل، مع حمام خاص وواي فاي مجاني.",
      en: "Air-conditioned Large Bed Room in Downtown Aswan accommodating 1 guest (900 EGP/night) or a married couple sharing one bed (priced at the Double Room rate), with private bathroom and free Wi-Fi.",
      de: "Klimatisiertes Zimmer mit großem Bett im Zentrum von Assuan für 1 Gast oder ein Ehepaar in einem Bett, mit eigenem Bad und kostenlosem WLAN.",
      fr: "Chambre Grand Lit climatisée au centre d'Assouan pour 1 personne ou un couple marié partageant un lit, avec salle de bain privative et Wi-Fi gratuit.",
      zh: "位于阿斯旺市中心的空调大床房，1人900 EGP/晚，夫妻同床按双人间价格计费，配独立卫浴和免费 Wi-Fi。",
    };
    const largeBeds = {
      ar: "سرير كبير (فرد: 900 ج.م | فردين: سعر الغرفة الدبل)",
      en: "1 Large Bed (1 Guest: 900 EGP | 2 Guests: Double Rate)",
      de: "1 Großes Bett (1 Gast: 900 EGP | 2 Gäste: Doppelpreis)",
      fr: "1 Grand Lit (1 Pers. : 900 EGP | 2 Pers. : Tarif Double)",
      zh: "1张大床（1人：900 EGP | 2人：双人间价）",
    };

    await db.execute(
      `UPDATE room_types
       SET physical_inventory = 5,
           max_adults = 2,
           max_children = 0,
           max_occupancy = 2,
           allow_couple_shared_bed = 1,
           names_json = $1,
           short_descriptions_json = $2,
           descriptions_json = $3,
           bed_configs_json = $4
       WHERE id = 'room_single'`,
      [
        JSON.stringify(largeNames),
        JSON.stringify(largeShort),
        JSON.stringify(largeDesc),
        JSON.stringify(largeBeds),
      ]
    );
    await db.execute("UPDATE room_types SET physical_inventory = 9 WHERE id = 'room_double'");
    await db.execute("UPDATE room_types SET physical_inventory = 7 WHERE id = 'room_triple'");
    await db.execute("UPDATE room_types SET physical_inventory = 2 WHERE id = 'room_quadruple'");
    await db.execute("UPDATE room_types SET physical_inventory = 1 WHERE id = 'room_family_suite'");

    await db.execute(
      `INSERT INTO site_settings (key, value_json)
       VALUES ('migration_real_inventory_v25', '{"applied":true}')
       ON CONFLICT (key) DO NOTHING`
    );
  }

  // Add Seven Persons Suite (1 unit only, max 7 guests) if not already added
  const existingSeven = await db.queryOne<{ id: string }>(
    "SELECT id FROM room_types WHERE id = 'room_seven_persons_suite'"
  );
  if (!existingSeven) {
    const names = {
      ar: "سويت عائلي سباعي",
      en: "Seven Persons Suite",
      de: "Sieben-Personen-Familiensuite",
      fr: "Suite Familiale 7 Personnes",
      zh: "七人家庭套房",
    };
    const shortDescriptions = {
      ar: "سويت عائلي سباعي فاخر يتسع لـ 7 أفراد (وحدة واحدة حصرية بالفندق).",
      en: "Exclusive 7-guest family suite — only one unit available in the hotel.",
      de: "Exklusive Familiensuite für 7 Gäste – nur eine Einheit im Hotel verfügbar.",
      fr: "Suite familiale exclusive pour 7 personnes — une seule unité dans l'hôtel.",
      zh: "尊享七人家庭套房——全酒店仅此一间，适合大家庭及团队。",
    };
    const descriptions = {
      ar: "سويت عائلي سباعي رحب يتسع حتى 7 أفراد مع توزيع مريح للأسرة وحمام خاص وتكييف هواء وواي فاي مجاني وتنظيف يومي. متاح منه وحدة واحدة فقط في الفندق.",
      en: "Our spacious Seven Persons Suite accommodates up to 7 guests with private bathroom, air conditioning, complimentary Wi-Fi, and daily housekeeping. Only one unit of this suite exists in the hotel.",
      de: "Unsere geräumige 7-Personen-Suite bietet Platz für bis zu 7 Gäste mit eigenem Bad, Klimaanlage, kostenlosem WLAN und täglicher Reinigung (nur 1 Einheit im Hotel).",
      fr: "Notre spacieuse suite 7 personnes accueille jusqu'à 7 voyageurs avec salle de bain privative, climatisation, Wi-Fi gratuit et ménage quotidien (1 seule unité disponible).",
      zh: "宽敞的七人家庭套房最多可容纳 7 位宾客，配备独立卫浴、空调、免费 Wi-Fi 与每日清洁（全酒店仅设 1 间）。",
    };
    const bedConfigs = {
      ar: "7 أسرّة فردية / توزيع عائلي",
      en: "7 Single Beds / Family Arrangement",
      de: "7 Einzelbetten / Familienaufteilung",
      fr: "7 Lits simples / Configuration familiale",
      zh: "7张单人床 / 家庭组合床位",
    };
    const facilities = [
      "free_wifi",
      "air_conditioning",
      "private_bathroom",
      "daily_housekeeping",
      "family_rooms",
      "meals_drinks",
      "reception_24h",
      "central_location",
    ];

    await db.execute(
      `INSERT INTO room_types (
        id, slug, sort_order, is_active, physical_inventory,
        max_adults, max_children, max_occupancy, allow_couple_shared_bed, size_sqm,
        names_json, short_descriptions_json, descriptions_json,
        bed_configs_json, facilities_json, default_price_egp, default_price_usd
      ) VALUES ('room_seven_persons_suite','seven-persons-suite',6,1,1,7,2,7,0,60,$1,$2,$3,$4,$5,3500,70)
      ON CONFLICT (id) DO NOTHING`,
      [
        JSON.stringify(names),
        JSON.stringify(shortDescriptions),
        JSON.stringify(descriptions),
        JSON.stringify(bedConfigs),
        JSON.stringify(facilities),
      ]
    );

    await db.execute(
      `INSERT INTO room_images (id, room_type_id, image_url, alt_json, is_primary, sort_order, is_placeholder)
       VALUES ('img_room_seven_persons_suite_1','room_seven_persons_suite','/images/rooms/room-placeholder.svg',$1,1,1,1)
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(names)]
    );

    await db.execute(
      `INSERT INTO seasonal_room_prices (id, season_id, room_type_id, price_egp, price_usd)
       VALUES ('srp_season_nov_dec_2026_room_seven','season_nov_dec_2026','room_seven_persons_suite',3500,70)
       ON CONFLICT (season_id, room_type_id) DO NOTHING`
    );
    await db.execute(
      `INSERT INTO seasonal_room_prices (id, season_id, room_type_id, price_egp, price_usd)
       VALUES ('srp_season_jan_apr_2027_room_seven','season_jan_apr_2027','room_seven_persons_suite',4200,70)
       ON CONFLICT (season_id, room_type_id) DO NOTHING`
    );
  }

  await ensureEnterpriseSchemaAndSeed(db);
}

async function addColumnIfMissing(
  db: DbAdapter,
  table: string,
  col: string,
  definition: string
): Promise<void> {
  if (db.driver === "sqlite") {
    const cols = await db.query<{ name: string }>(`PRAGMA table_info(${table})`);
    if (!cols.some((c) => c.name === col)) {
      await db.execute(`ALTER TABLE ${table} ADD COLUMN ${col} ${definition}`);
    }
  } else {
    await db.execute(
      `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${col} ${definition}`
    );
  }
}

async function ensureEnterpriseSchemaAndSeed(db: DbAdapter): Promise<void> {
  await addColumnIfMissing(db, "users", "permissions_json", "TEXT");
  await addColumnIfMissing(db, "room_types", "group_discount_pct", "REAL NOT NULL DEFAULT 0");
  await addColumnIfMissing(db, "room_types", "extra_guest_fee_egp", "REAL NOT NULL DEFAULT 0");
  await addColumnIfMissing(db, "room_types", "extra_guest_fee_usd", "REAL NOT NULL DEFAULT 0");
  await addColumnIfMissing(db, "booking_requests", "transfer_receipt_url", "TEXT");
  await addColumnIfMissing(db, "booking_requests", "payment_reference", "TEXT");
  await addColumnIfMissing(db, "booking_requests", "remaining_amount", "REAL NOT NULL DEFAULT 0");
  await addColumnIfMissing(db, "tours", "duration_json", "TEXT");
  await addColumnIfMissing(db, "tours", "departure_time", "TEXT");
  await addColumnIfMissing(db, "tours", "private_price", "REAL");
  await addColumnIfMissing(db, "tours", "max_guests", "INTEGER NOT NULL DEFAULT 12");
  await addColumnIfMissing(db, "tours", "available_seats", "INTEGER NOT NULL DEFAULT 12");
  await addColumnIfMissing(db, "tours", "includes_json", "TEXT");
  await addColumnIfMissing(db, "tours", "excludes_json", "TEXT");
  await addColumnIfMissing(db, "media_assets", "seo_filename", "TEXT");
  await addColumnIfMissing(db, "media_assets", "caption_json", "TEXT");
  await addColumnIfMissing(db, "media_assets", "keywords_json", "TEXT");
  await addColumnIfMissing(db, "media_assets", "language", "TEXT DEFAULT 'all'");

  const checkMigrated = await db.queryOne<{ key: string }>(
    "SELECT key FROM site_settings WHERE key = 'migration_hms_constraints_v3'"
  );
  if (!checkMigrated) {
    if (db.driver === "sqlite") {
      const usersMeta = await db.queryOne<{ sql: string }>(
        "SELECT sql FROM sqlite_master WHERE type='table' AND name='users'"
      );
      const bkMeta = await db.queryOne<{ sql: string }>(
        "SELECT sql FROM sqlite_master WHERE type='table' AND name='booking_requests'"
      );
      const medMeta = await db.queryOne<{ sql: string }>(
        "SELECT sql FROM sqlite_master WHERE type='table' AND name='media_assets'"
      );

      await db.execScript("PRAGMA foreign_keys = OFF;");
      try {
        if (usersMeta?.sql && !usersMeta.sql.includes("reservations_staff")) {
          await db.execScript(`
            BEGIN IMMEDIATE;
            CREATE TABLE users_new (
              id TEXT PRIMARY KEY,
              email TEXT NOT NULL UNIQUE,
              full_name TEXT NOT NULL,
              password_hash TEXT NOT NULL,
              role TEXT NOT NULL CHECK (role IN ('super_admin','manager','reception_staff','reservations_staff','accounting_staff','marketing_staff','maintenance_staff','content_editor')),
              is_active INTEGER NOT NULL DEFAULT 1,
              permissions_json TEXT,
              last_login_at TEXT,
              created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
              updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            INSERT INTO users_new (id,email,full_name,password_hash,role,is_active,permissions_json,last_login_at,created_at,updated_at)
              SELECT id,email,full_name,password_hash,role,is_active,permissions_json,last_login_at,created_at,updated_at FROM users;
            DROP TABLE users;
            ALTER TABLE users_new RENAME TO users;
            COMMIT;
          `);
        }
        if (bkMeta?.sql && !bkMeta.sql.includes("checked_in")) {
          await db.execScript(`
            BEGIN IMMEDIATE;
            CREATE TABLE booking_requests_new (
              id TEXT PRIMARY KEY,
              reference_code TEXT NOT NULL UNIQUE,
              nationality_category TEXT NOT NULL CHECK (nationality_category IN ('egyptian','international')),
              currency TEXT NOT NULL CHECK (currency IN ('EGP','USD')),
              arrival_date TEXT NOT NULL,
              departure_date TEXT NOT NULL,
              nights INTEGER NOT NULL,
              adults INTEGER NOT NULL,
              children INTEGER NOT NULL DEFAULT 0,
              couple_shared_bed INTEGER NOT NULL DEFAULT 0,
              rooms_count INTEGER NOT NULL DEFAULT 1,
              room_type_id TEXT NOT NULL REFERENCES room_types(id),
              room_name_snapshot TEXT NOT NULL,
              guest_name TEXT NOT NULL,
              guest_phone TEXT NOT NULL,
              guest_email TEXT,
              guest_notes TEXT,
              locale TEXT NOT NULL DEFAULT 'en',
              nightly_breakdown_json TEXT NOT NULL,
              average_nightly_rate REAL NOT NULL,
              estimated_total REAL NOT NULL,
              status TEXT NOT NULL DEFAULT 'new_request' CHECK (status IN ('new_request','under_review','available','awaiting_deposit','deposit_received','confirmed','checked_in','checked_out','cancelled','rejected','completed')),
              deposit_amount REAL NOT NULL DEFAULT 0,
              deposit_currency TEXT,
              deposit_verified INTEGER NOT NULL DEFAULT 0,
              deposit_verified_at TEXT,
              remaining_amount REAL NOT NULL DEFAULT 0,
              payment_reference TEXT,
              transfer_receipt_url TEXT,
              assigned_staff_id TEXT REFERENCES users(id),
              internal_notes TEXT,
              whatsapp_sent_at TEXT,
              created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
              updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            INSERT INTO booking_requests_new (id,reference_code,nationality_category,currency,arrival_date,departure_date,nights,adults,children,couple_shared_bed,rooms_count,room_type_id,room_name_snapshot,guest_name,guest_phone,guest_email,guest_notes,locale,nightly_breakdown_json,average_nightly_rate,estimated_total,status,deposit_amount,deposit_currency,deposit_verified,deposit_verified_at,remaining_amount,payment_reference,transfer_receipt_url,assigned_staff_id,internal_notes,whatsapp_sent_at,created_at,updated_at)
              SELECT id,reference_code,nationality_category,currency,arrival_date,departure_date,nights,adults,children,COALESCE(couple_shared_bed,0),rooms_count,room_type_id,room_name_snapshot,guest_name,guest_phone,guest_email,guest_notes,locale,nightly_breakdown_json,average_nightly_rate,estimated_total,status,deposit_amount,deposit_currency,deposit_verified,deposit_verified_at,MAX(0, estimated_total - deposit_amount),payment_reference,transfer_receipt_url,assigned_staff_id,internal_notes,whatsapp_sent_at,created_at,updated_at FROM booking_requests;
            DROP TABLE booking_requests;
            ALTER TABLE booking_requests_new RENAME TO booking_requests;
            CREATE INDEX IF NOT EXISTS idx_booking_dates ON booking_requests (room_type_id, arrival_date, departure_date, status);
            CREATE INDEX IF NOT EXISTS idx_booking_ref ON booking_requests (reference_code);
            COMMIT;
          `);
        }
        if (medMeta?.sql && !medMeta.sql.includes("'rejected'")) {
          await db.execScript(`
            BEGIN IMMEDIATE;
            CREATE TABLE media_assets_new (
              id TEXT PRIMARY KEY,
              category TEXT NOT NULL CHECK (category IN ('single_room','double_room','triple_room','quadruple_room','five_person_suite','private_bathrooms','reception','facilities','general_gallery','tours','branding')),
              room_type_id TEXT REFERENCES room_types(id) ON DELETE SET NULL,
              image_url TEXT NOT NULL,
              title_json TEXT NOT NULL,
              alt_json TEXT NOT NULL,
              seo_filename TEXT,
              caption_json TEXT,
              keywords_json TEXT,
              language TEXT DEFAULT 'all',
              source_type TEXT NOT NULL DEFAULT 'owner_upload' CHECK (source_type IN ('owner_upload','booking_export','placeholder','other_authorized')),
              source_url TEXT,
              width INTEGER,
              height INTEGER,
              file_size_bytes INTEGER,
              mime_type TEXT,
              permission_status TEXT NOT NULL DEFAULT 'pending_authorization' CHECK (permission_status IN ('approved','pending_authorization','unapproved','rejected')),
              is_placeholder INTEGER NOT NULL DEFAULT 0,
              is_active INTEGER NOT NULL DEFAULT 1,
              sort_order INTEGER NOT NULL DEFAULT 10,
              uploaded_by TEXT REFERENCES users(id),
              created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
              updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            INSERT INTO media_assets_new (id,category,room_type_id,image_url,title_json,alt_json,seo_filename,caption_json,keywords_json,language,source_type,source_url,width,height,file_size_bytes,mime_type,permission_status,is_placeholder,is_active,sort_order,uploaded_by,created_at,updated_at)
              SELECT id,category,room_type_id,image_url,title_json,alt_json,seo_filename,caption_json,keywords_json,language,source_type,source_url,width,height,file_size_bytes,mime_type,permission_status,is_placeholder,is_active,sort_order,uploaded_by,created_at,updated_at FROM media_assets;
            DROP TABLE media_assets;
            ALTER TABLE media_assets_new RENAME TO media_assets;
            CREATE INDEX IF NOT EXISTS idx_media_assets_cat ON media_assets (category, permission_status);
            COMMIT;
          `);
        }
      } finally {
        await db.execScript("PRAGMA foreign_keys = ON;");
      }
    } else {
      await db.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
      await db.execute("ALTER TABLE booking_requests DROP CONSTRAINT IF EXISTS booking_requests_status_check");
      await db.execute("ALTER TABLE media_assets DROP CONSTRAINT IF EXISTS media_assets_permission_status_check");
    }

    await db.execute(
      `INSERT INTO site_settings (key, value_json)
       VALUES ('migration_hms_constraints_v3', '{"applied":true}')
       ON CONFLICT (key) DO NOTHING`
    );
  }

  const emptyDur = JSON.stringify({
    ar: "نصف يوم / حسب الطلب",
    en: "Half Day / Custom Schedule",
    de: "Halbtag / Flexibel",
    fr: "Demi-journée / Flexible",
    zh: "半日游 / 灵活安排",
  });
  const emptyInc = JSON.stringify({
    ar: "مركبة مكيفة • التنسيق المباشر مع استقبال الفندق",
    en: "Air-conditioned vehicle • Direct reception coordination",
    de: "Klimatisiertes Fahrzeug • Direkte Rezeptionskoordination",
    fr: "Véhicule climatisé • Coordination directe avec la réception",
    zh: "空调专车 • 酒店前台直接协调安排",
  });
  const emptyExc = JSON.stringify({
    ar: "تذاكر دخول المعابد • المصاريف الشخصية",
    en: "Temple entry tickets • Personal expenses",
    de: "Eintrittskarten • Persönliche Ausgaben",
    fr: "Billets d'entrée des temples • Dépenses personnelles",
    zh: "景点门票 • 个人消费",
  });
  await db.execute(
    `UPDATE tours SET duration_json = COALESCE(duration_json, $1), includes_json = COALESCE(includes_json, $2), excludes_json = COALESCE(excludes_json, $3), departure_time = COALESCE(departure_time, '08:00 AM'), private_price = COALESCE(private_price, ROUND(price * 1.8))`,
    [emptyDur, emptyInc, emptyExc]
  );

  const existingSeo = await db.queryOne<{ page_key: string }>(
    "SELECT page_key FROM seo_overrides LIMIT 1"
  );
  if (!existingSeo) {
    const seoRows = [
      {
        key: "/",
        title: {
          ar: "فندق الكيلاني أسوان | فندق في وسط البلد أسوان – مصر",
          en: "Keylany Hotel Aswan | Hotel in Aswan Downtown, Egypt",
          de: "Keylany Hotel Aswan | Hotel im Zentrum von Assuan",
          fr: "Keylany Hotel Aswan | Hôtel au centre d'Assouan, Égypte",
          zh: "阿斯旺凯拉尼酒店 | 埃及阿斯旺市中心酒店",
        },
        desc: {
          ar: "أقم في فندق الكيلاني بوسط مدينة أسوان: غرف مفردة وعائلية مكيفة بحمامات خاصة، واي فاي مجاني، استقبال 24 ساعة، وحجز رحلات أبو سمبل والمعابد مباشرة.",
          en: "Discover Keylany Hotel Aswan, conveniently located in downtown Aswan, Egypt. Enjoy comfortable rooms, private bathrooms, air conditioning, free Wi-Fi and easy access to local services and tourist attractions. Contact us to book your stay.",
          de: "Keylany Hotel Aswan im Zentrum von Assuan: klimatisierte Zimmer mit eigenem Bad, kostenloses WLAN und direkte Ausflüge.",
          fr: "Keylany Hotel Aswan au centre d'Assouan : chambres climatisées avec salle de bain privative, Wi-Fi gratuit et excursions.",
          zh: "探索位于阿斯旺市中心的凯拉尼酒店，配备空调独立卫浴客房、免费 Wi-Fi 与 24 小时前台接待。",
        },
        kw: {
          ar: "فندق الكيلاني أسوان, فندق في أسوان, فنادق وسط البلد أسوان, حجز فنادق أسوان, فندق للعائلات في أسوان",
          en: "Keylany Hotel Aswan, Hotel in Aswan Egypt, Hotel in Aswan Downtown, Aswan Downtown Accommodation, Book Hotel in Aswan",
          de: "Keylany Hotel Aswan, Hotel Assuan Zentrum",
          fr: "Keylany Hotel Aswan, Hôtel Assouan centre-ville",
          zh: "Keylany Hotel Aswan, 阿斯旺市中心酒店",
        },
      },
      {
        key: "/rooms/single-room",
        title: {
          ar: "غرفة لارج بيد في أسوان | فندق الكيلاني أسوان",
          en: "Large Bed Room in Aswan | Keylany Hotel Aswan",
          de: "Zimmer mit großem Bett in Assuan | Keylany Hotel Aswan",
          fr: "Chambre Grand Lit à Assouan | Keylany Hotel Aswan",
          zh: "阿斯旺大床房 | 凯拉尼酒店",
        },
        desc: {
          ar: "استمتع بإقامة مريحة في غرفة لارج بيد بفندق الكيلاني – أسوان، بسعر 900 ج.م للفرد الواحد أو بسعر الغرفة الدبل لزوجين، مع حمام خاص وتكييف وخدمة استقبال 24 ساعة.",
          en: "Comfortable downtown Large Bed Room in Aswan for 1 adult (900 EGP) or 1 married couple sharing one bed (Double Room rate), with private bathroom and A/C.",
          de: "Komfortables Zimmer mit großem Bett im Zentrum von Assuan mit eigenem Bad und Klimaanlage.",
          fr: "Chambre Grand Lit confortable au centre d'Assouan avec salle de bain privative et climatisation.",
          zh: "阿斯旺市中心舒适大床房，配独立卫浴和空调。",
        },
        kw: {
          ar: "غرفة لارج بيد أسوان, حجز غرفة لارج بيد, فندق وسط البلد أسوان",
          en: "Large Bed Room in Aswan, Downtown Aswan Hotel Room, Keylany Hotel Aswan",
          de: "Large Bed Zimmer Assuan",
          fr: "Chambre Grand Lit Assouan",
          zh: "阿斯旺大床房",
        },
      },
      {
        key: "/rooms/seven-persons-suite",
        title: {
          ar: "سويت عائلي سباعي في أسوان (7 أفراد) | فندق الكيلاني أسوان",
          en: "Seven Person Family Suite in Aswan | Group Accommodation Egypt",
          de: "Sieben-Personen-Familiensuite Assuan | Keylany Hotel",
          fr: "Suite Familiale 7 Personnes Assouan | Keylany Hotel",
          zh: "阿斯旺七人家庭套房 | 凯拉尼酒店",
        },
        desc: {
          ar: "هل تبحث عن إقامة تجمع العائلة كلها في مكان واحد؟ يوفر فندق الكيلاني – أسوان سويتًا عائليًا مميزًا يتسع حتى سبعة أفراد في قلب أسوان (وحدة واحدة فقط بالفندق).",
          en: "Spacious Seven Person Family Suite in downtown Aswan accommodating up to 7 guests under one roof—our sole flagship group suite with private bathroom, A/C, and Wi-Fi.",
          de: "Geräumige Familiensuite für bis zu 7 Gäste im Zentrum von Assuan.",
          fr: "Spacieuse suite familiale jusqu'à 7 personnes au cœur d'Assouan.",
          zh: "阿斯旺市中心最多容纳 7 人的宽敞家庭套房。",
        },
        kw: {
          ar: "سويت عائلي سبعة أفراد في أسوان, فندق للعائلات الكبيرة في أسوان, فندق للمجموعات السياحية في أسوان",
          en: "Seven Person Suite Aswan, Large Family Suite in Aswan Egypt, Group Accommodation in Aswan",
          de: "Familiensuite Assuan 7 Personen",
          fr: "Suite familiale 7 personnes Assouan",
          zh: "阿斯旺七人套房",
        },
      },
    ];
    for (const s of seoRows) {
      await db.execute(
        `INSERT INTO seo_overrides (page_key, canonical_url, robots_index, title_json, description_json, keywords_json)
         VALUES ($1, $2, 1, $3, $4, $5) ON CONFLICT (page_key) DO NOTHING`,
        [s.key, s.key, JSON.stringify(s.title), JSON.stringify(s.desc), JSON.stringify(s.kw)]
      );
    }
  }

  await db.execute(
    `INSERT INTO site_settings (key, value_json)
     VALUES ('analytics_integrations', '{"ga4MeasurementId":"","gscVerificationToken":"","gscSiteUrl":"","gbpUrl":""}')
     ON CONFLICT (key) DO NOTHING`
  );
}

async function seedCmsAndMediaIfEmpty(db: DbAdapter): Promise<void> {
  const existingVersion = await db.queryOne<{ id: string }>(
    "SELECT id FROM site_content_versions LIMIT 1"
  );
  if (!existingVersion) {
    const initialContent = {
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
      promotionalBanner: DEFAULT_HOTEL_PROFILE.promotionBanner,
      promotionalActive: false,
      contactPhone: DEFAULT_HOTEL_PROFILE.phone,
      contactEmail: DEFAULT_HOTEL_PROFILE.email,
      heroImageUrl: "/images/hotel/hero-placeholder.svg",
    };

    await db.execute(
      `INSERT INTO site_content_versions (id, version_number, label, status, content_json, published_at)
       VALUES ('ver_1', 1, 'Initial Published Baseline v1', 'published', $1, CURRENT_TIMESTAMP)`,
      [JSON.stringify(initialContent)]
    );
  }

  const existingMedia = await db.queryOne<{ id: string }>(
    "SELECT id FROM media_assets LIMIT 1"
  );
  if (!existingMedia) {
    const seededMedia = [
      {
        id: "med_single_ph",
        category: "single_room",
        roomTypeId: "room_single",
        url: "/images/rooms/room-placeholder.svg",
        title: { ar: "غرفة مفردة (صورة مؤقتة)", en: "Single Room (Placeholder)", de: "Einzelzimmer (Platzhalter)", fr: "Chambre Simple (Aperçu)", zh: "单人间（占位图）" },
      },
      {
        id: "med_double_ph",
        category: "double_room",
        roomTypeId: "room_double",
        url: "/images/rooms/room-placeholder.svg",
        title: { ar: "غرفة مزدوجة (صورة مؤقتة)", en: "Double Room (Placeholder)", de: "Doppelzimmer (Platzhalter)", fr: "Chambre Double (Aperçu)", zh: "双人间（占位图）" },
      },
      {
        id: "med_triple_ph",
        category: "triple_room",
        roomTypeId: "room_triple",
        url: "/images/rooms/room-placeholder.svg",
        title: { ar: "غرفة ثلاثية (صورة مؤقتة)", en: "Triple Room (Placeholder)", de: "Dreibettzimmer (Platzhalter)", fr: "Chambre Triple (Aperçu)", zh: "三人间（占位图）" },
      },
      {
        id: "med_quad_ph",
        category: "quadruple_room",
        roomTypeId: "room_quadruple",
        url: "/images/rooms/room-placeholder.svg",
        title: { ar: "غرفة رباعية (صورة مؤقتة)", en: "Quadruple Room (Placeholder)", de: "Vierbettzimmer (Platzhalter)", fr: "Chambre Quadruple (Aperçu)", zh: "四人间（占位图）" },
      },
      {
        id: "med_suite_ph",
        category: "five_person_suite",
        roomTypeId: "room_family_suite",
        url: "/images/rooms/room-placeholder.svg",
        title: { ar: "جناح عائلي لخمسة أفراد (صورة مؤقتة)", en: "Five-Person Family Suite (Placeholder)", de: "Familiensuite (Platzhalter)", fr: "Suite Familiale (Aperçu)", zh: "家庭套房（占位图）" },
      },
      {
        id: "med_reception_ph",
        category: "reception",
        roomTypeId: null,
        url: "/images/hotel/hero-placeholder.svg",
        title: { ar: "الاستقبال والواجهة (صورة مؤقتة)", en: "Reception & Exterior (Placeholder)", de: "Rezeption (Platzhalter)", fr: "Réception (Aperçu)", zh: "前台与外观（占位图）" },
      },
    ];

    let order = 1;
    for (const m of seededMedia) {
      await db.execute(
        `INSERT INTO media_assets (
          id, category, room_type_id, image_url, title_json, alt_json,
          source_type, permission_status, is_placeholder, is_active, sort_order, width, height, mime_type
        ) VALUES ($1,$2,$3,$4,$5,$6,'placeholder','approved',1,1,$7,960,640,'image/svg+xml')`,
        [
          m.id,
          m.category,
          m.roomTypeId,
          m.url,
          JSON.stringify(m.title),
          JSON.stringify(m.title),
          order++,
        ]
      );
    }
  }
}

async function seedInitialCoreData(db: DbAdapter): Promise<void> {

  await db.transaction(async (tx) => {
    const again = await tx.queryOne<{ id: string }>(
      "SELECT id FROM room_types LIMIT 1"
    );
    if (again) return;

    // 1. Seed Staff Users (only if ADMIN_SEED_DISABLED !== "true")
    if (process.env.ADMIN_SEED_DISABLED !== "true") {
      const users = [
        {
          id: "usr_super_admin",
          email: "admin@keylanyhotel.com",
          fullName: "ابوسندس",
          password: process.env.SEED_ADMIN_PASSWORD || "741523",
          role: "super_admin",
        },
        {
          id: "usr_manager",
          email: "manager@keylanyhotel.com",
          fullName: "Hotel General Manager",
          password: process.env.SEED_MANAGER_PASSWORD || "KeylanyManager!2026",
          role: "manager",
        },
        {
          id: "usr_reception",
          email: "reception@keylanyhotel.com",
          fullName: "Front Desk Reception",
          password: process.env.SEED_RECEPTION_PASSWORD || "KeylanyReception!2026",
          role: "reception_staff",
        },
        {
          id: "usr_editor",
          email: "editor@keylanyhotel.com",
          fullName: "Hospitality Content Editor",
          password: process.env.SEED_EDITOR_PASSWORD || "KeylanyEditor!2026",
          role: "content_editor",
        },
      ];

      for (const u of users) {
        await tx.execute(
          `INSERT INTO users (id, email, full_name, password_hash, role, is_active)
           VALUES ($1, $2, $3, $4, $5, 1)
           ON CONFLICT (email) DO NOTHING`,
          [u.id, u.email, u.fullName, hashPassword(u.password), u.role]
        );
      }
    }

    // 2. Seed Site Settings
    await tx.execute(
      `INSERT INTO site_settings (key, value_json) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      ["hotel_profile", JSON.stringify(DEFAULT_HOTEL_PROFILE)]
    );

    // 3. Seed Hotel Room Categories (Total 25 physical units)
    const rooms = [
      {
        id: "room_single",
        slug: "single-room",
        sortOrder: 1,
        inventory: 5,
        maxAdults: 2,
        maxChildren: 0,
        maxOccupancy: 2,
        sizeSqm: 18,
        defaultEgp: 900,
        defaultUsd: 25,
        janAprEgp: 1000,
        names: {
          ar: "غرفة لارج بيد",
          en: "Large Bed Room",
          de: "Zimmer mit großem Bett (Large Bed)",
          fr: "Chambre Grand Lit (Large Bed)",
          zh: "大床房 (Large Bed Room)",
        },
        shortDescriptions: {
          ar: "غرفة لارج بيد مريحة لفرد واحد (900 ج.م) أو زوجين على سرير واحد (بسعر الغرفة الدبل).",
          en: "Comfortable Large Bed Room: 900 EGP/night for 1 guest, or Double Room rate for 2 guests (married couple).",
          de: "Komfortables Zimmer mit großem Bett: 900 EGP für 1 Gast oder Doppelzimmerpreis für 2 Gäste (Ehepaar).",
          fr: "Chambre Grand Lit confortable : 900 EGP pour 1 personne ou tarif Chambre Double pour 2 personnes.",
          zh: "舒适大床房：1位宾客900 EGP/晚，2位宾客（夫妻）自动按双人间价格计费。",
        },
        descriptions: {
          ar: "غرفة لارج بيد هادئة ومكيفة بسرير كبير مريح، مناسبة لفرد واحد بسعر 900 ج.م/ليلة أو لزوج وزوجته على نفس السرير بسعر الغرفة الدبل، مع حمام خاص وواي فاي مجاني.",
          en: "Air-conditioned Large Bed Room in Downtown Aswan accommodating 1 guest (900 EGP/night) or a married couple sharing one bed (priced at the Double Room rate), with private bathroom and free Wi-Fi.",
          de: "Klimatisiertes Zimmer mit großem Bett im Zentrum von Assuan für 1 Gast oder ein Ehepaar in einem Bett, mit eigenem Bad und kostenlosem WLAN.",
          fr: "Chambre Grand Lit climatisée au centre d'Assouan pour 1 personne ou un couple marié partageant un lit, avec salle de bain privative et Wi-Fi gratuit.",
          zh: "位于阿斯旺市中心的空调大床房，1人900 EGP/晚，夫妻同床按双人间价格计费，配独立卫浴和免费 Wi-Fi。",
        },
        bedConfigs: {
          ar: "سرير كبير (فرد: 900 ج.م | فردين: سعر الغرفة الدبل)",
          en: "1 Large Bed (1 Guest: 900 EGP | 2 Guests: Double Rate)",
          de: "1 Großes Bett (1 Gast: 900 EGP | 2 Gäste: Doppelpreis)",
          fr: "1 Grand Lit (1 Pers. : 900 EGP | 2 Pers. : Tarif Double)",
          zh: "1张大床（1人：900 EGP | 2人：双人间价）",
        },
        facilities: [
          "free_wifi",
          "air_conditioning",
          "private_bathroom",
          "daily_housekeeping",
          "reception_24h",
        ],
      },
      {
        id: "room_double",
        slug: "double-room",
        sortOrder: 2,
        inventory: 9,
        maxAdults: 2,
        maxChildren: 1,
        maxOccupancy: 2,
        sizeSqm: 22,
        defaultEgp: 1000,
        defaultUsd: 30,
        janAprEgp: 1200,
        names: {
          ar: "غرفة مزدوجة",
          en: "Double Room",
          de: "Doppelzimmer",
          fr: "Chambre Double",
          zh: "双人间",
        },
        shortDescriptions: {
          ar: "غرفة مزدوجة أنيقة بسريرين فرديين مثالية للثنائيات والأصدقاء.",
          en: "Comfortable twin-bedded room with private bathroom and downtown convenience.",
          de: "Komfortables Zimmer mit zwei Einzelbetten, eigenem Bad und zentraler Lage.",
          fr: "Chambre confortable à deux lits simples avec salle de bain privative au cœur d'Assouan.",
          zh: "舒适的双床客房，配备独立卫浴，地处阿斯旺市中心便利地段。",
        },
        descriptions: {
          ar: "غرفة مزدوجة رحبة تضم سريرين فرديين، وتكييف هواء، وحماماً خاصاً، وخزانة ملابس، وإنترنت لاسلكي مجاني، وخدمة غرف وتنظيف يومي.",
          en: "Well-appointed room with two single beds, crisp linens, air conditioning, private bathroom, complimentary Wi-Fi, daily housekeeping, and optional drink and meal service.",
          de: "Geschmackvoll eingerichtetes Zimmer mit zwei Einzelbetten, Klimaanlage, eigenem Bad, kostenlosem WLAN, täglicher Reinigung sowie Getränke- und Zimmerservice.",
          fr: "Chambre soignée dotée de deux lits simples, climatisation, salle de bain privative, Wi-Fi gratuit, ménage quotidien et service de boissons et repas.",
          zh: "设施齐全的客房，配有两张单人床、空调、独立卫浴、免费 Wi-Fi、每日清洁以及餐饮饮品服务。",
        },
        bedConfigs: {
          ar: "2 سرير فردي",
          en: "2 Single Beds",
          de: "2 Einzelbetten",
          fr: "2 Lits simples",
          zh: "2张单人床",
        },
        facilities: [
          "free_wifi",
          "air_conditioning",
          "private_bathroom",
          "daily_housekeeping",
          "meals_drinks",
          "reception_24h",
        ],
      },
      {
        id: "room_triple",
        slug: "triple-room",
        sortOrder: 3,
        inventory: 7,
        maxAdults: 3,
        maxChildren: 1,
        maxOccupancy: 3,
        sizeSqm: 28,
        defaultEgp: 1500,
        defaultUsd: 35,
        janAprEgp: 1800,
        names: {
          ar: "غرفة ثلاثية",
          en: "Triple Room",
          de: "Dreibettzimmer",
          fr: "Chambre Triple",
          zh: "三人间",
        },
        shortDescriptions: {
          ar: "مساحة مريحة لثلاثة ضيوف مع 3 أسرة فردية وحمام خاص.",
          en: "Spacious accommodation for three guests with three single beds and full amenities.",
          de: "Geräumiges Zimmer für drei Gäste mit drei Einzelbetten und kompletter Ausstattung.",
          fr: "Hébergement spacieux pour trois personnes avec trois lits simples et équipements complets.",
          zh: "宽敞的三人住宿空间，配有三张单人床及齐全设施。",
        },
        descriptions: {
          ar: "غرفة ثلاثية عملية للعائلات الصغيرة أو مجموعات الأصدقاء، تضم 3 أسرة فردية، وحمام خاص، وتكييف هواء، وواي فاي مجاني، وتنظيف يومي.",
          en: "Ideal for small families or traveling friends, featuring three single beds, air conditioning, private bathroom, free Wi-Fi, wardrobe, and 24-hour front desk support.",
          de: "Ideal für kleine Familien oder Reisegruppen mit drei Einzelbetten, Klimaanlage, eigenem Bad, kostenlosem WLAN und 24-Stunden-Rezeption.",
          fr: "Parfaite pour les petites familles ou amis, offrant trois lits simples, climatisation, salle de bain privative, Wi-Fi gratuit et réception 24h/24.",
          zh: "适合小型家庭或结伴出行的朋友，配备三张单人床、空调、独立卫浴、免费 Wi-Fi 及 24 小时前台服务。",
        },
        bedConfigs: {
          ar: "3 أسرة فردية",
          en: "3 Single Beds",
          de: "3 Einzelbetten",
          fr: "3 Lits simples",
          zh: "3张单人床",
        },
        facilities: [
          "free_wifi",
          "air_conditioning",
          "private_bathroom",
          "daily_housekeeping",
          "meals_drinks",
          "reception_24h",
        ],
      },
      {
        id: "room_quadruple",
        slug: "quadruple-room",
        sortOrder: 4,
        inventory: 2,
        maxAdults: 4,
        maxChildren: 1,
        maxOccupancy: 4,
        sizeSqm: 34,
        defaultEgp: 2000,
        defaultUsd: 45,
        janAprEgp: 2400,
        names: {
          ar: "غرفة رباعية",
          en: "Quadruple Room",
          de: "Vierbettzimmer",
          fr: "Chambre Quadruple",
          zh: "四人间",
        },
        shortDescriptions: {
          ar: "غرفة عائلية واسعة بأربعة أسرة فردية وحمام خاص في قلب أسوان.",
          en: "Generous four-bed room with private bathroom suited for families and groups.",
          de: "Großzügiges Vierbettzimmer mit eigenem Bad für Familien und Gruppen.",
          fr: "Vaste chambre à quatre lits avec salle de bain privative pour familles et groupes.",
          zh: "宽敞的四床家庭及团队客房，配有独立卫浴，地处阿斯旺市中心。",
        },
        descriptions: {
          ar: "غرفة رباعية واسعة بحمام خاص، تحتوي على 4 أسرة فردية، وتكييف هواء، ومرافق متكاملة تضمن راحة العائلات والمجموعات في وسط أسوان.",
          en: "Designed for families and small groups seeking comfort in downtown Aswan. Includes four single beds, private bathroom, air conditioning, free Wi-Fi, and daily housekeeping.",
          de: "Entwickelt für Familien und Gruppen im Zentrum von Assuan: vier Einzelbetten, eigenes Bad, Klimaanlage, kostenloses WLAN und tägliche Reinigung.",
          fr: "Conçue pour les familles et groupes au cœur d'Assouan : quatre lits simples, salle de bain privative, climatisation, Wi-Fi gratuit et ménage quotidien.",
          zh: "专为阿斯旺市中心家庭及小团队旅客打造，配四张单人床、独立卫浴、空调、免费 Wi-Fi 及每日清洁。",
        },
        bedConfigs: {
          ar: "4 أسرة فردية",
          en: "4 Single Beds",
          de: "4 Einzelbetten",
          fr: "4 Lits simples",
          zh: "4张单人床",
        },
        facilities: [
          "free_wifi",
          "air_conditioning",
          "private_bathroom",
          "daily_housekeeping",
          "family_rooms",
          "meals_drinks",
          "reception_24h",
        ],
      },
      {
        id: "room_family_suite",
        slug: "five-person-family-suite",
        sortOrder: 5,
        inventory: 1,
        maxAdults: 5,
        maxChildren: 2,
        maxOccupancy: 5,
        sizeSqm: 45,
        defaultEgp: 2500,
        defaultUsd: 50,
        janAprEgp: 3000,
        names: {
          ar: "جناح عائلي لخمسة أفراد",
          en: "Five-Person Family Suite",
          de: "Familien-Suite für 5 Personen",
          fr: "Suite Familiale 5 Personnes",
          zh: "五人家庭套房",
        },
        shortDescriptions: {
          ar: "أكبر أجنحتنا العائلية المصممة لإقامة مريحة لخمسة أشخاص في وسط البلد.",
          en: "Our spacious flagship suite accommodating up to five guests with private seating.",
          de: "Unsere geräumige Familiensuite für bis zu fünf Gäste mit separatem Sitzbereich.",
          fr: "Notre suite familiale phare pouvant accueillir jusqu'à cinq personnes avec coin salon.",
          zh: "我们宽敞的旗舰家庭套房，配备独立休息区，最多可容纳五位宾客。",
        },
        descriptions: {
          ar: "جناح عائلي متكامل يسع حتى 5 أفراد مع توزيع مرن للأسرة وسرير أريكة، وحمام خاص، وتكييف هواء، وواي فاي مجاني، وخدمة استقبال على مدار الساعة.",
          en: "Our flagship Five-Person Family Suite offers generous space for larger families, featuring multiple single beds plus a sofa bed, private bathroom, air conditioning, complimentary Wi-Fi, and dedicated hospitality.",
          de: "Unsere Familien-Suite bietet viel Platz für bis zu fünf Personen mit mehreren Einzelbetten und Schlafsofa, eigenem Bad, Klimaanlage, kostenlosem WLAN und 24-Stunden-Service.",
          fr: "Notre suite familiale 5 personnes offre un bel espace pour les grandes familles avec plusieurs lits simples et un canapé-lit, salle de bain privative, climatisation et Wi-Fi gratuit.",
          zh: "我们的五人家庭套房空间充裕，配有多个单人床及一张沙发床、独立卫浴、空调、免费 Wi-Fi 与贴心前台服务。",
        },
        bedConfigs: {
          ar: "5 أسرة فردية + سرير أريكة",
          en: "5 Single Beds + 1 Sofa Bed",
          de: "5 Einzelbetten + 1 Schlafsofa",
          fr: "5 Lits simples + 1 Canapé-lit",
          zh: "5张单人床 + 1张沙发床",
        },
        facilities: [
          "free_wifi",
          "air_conditioning",
          "private_bathroom",
          "daily_housekeeping",
          "family_rooms",
          "meals_drinks",
          "reception_24h",
          "central_location",
        ],
      },
    ];

    for (const r of rooms) {
      await tx.execute(
        `INSERT INTO room_types (
          id, slug, sort_order, is_active, physical_inventory,
          max_adults, max_children, max_occupancy, size_sqm,
          names_json, short_descriptions_json, descriptions_json,
          bed_configs_json, facilities_json, default_price_egp, default_price_usd
        ) VALUES ($1,$2,$3,1,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          r.id,
          r.slug,
          r.sortOrder,
          r.inventory,
          r.maxAdults,
          r.maxChildren,
          r.maxOccupancy,
          r.sizeSqm,
          JSON.stringify(r.names),
          JSON.stringify(r.shortDescriptions),
          JSON.stringify(r.descriptions),
          JSON.stringify(r.bedConfigs),
          JSON.stringify(r.facilities),
          r.defaultEgp,
          r.defaultUsd,
        ]
      );

      await tx.execute(
        `INSERT INTO room_images (id, room_type_id, image_url, alt_json, is_primary, sort_order, is_placeholder)
         VALUES ($1,$2,$3,$4,1,1,1)`,
        [
          `img_${r.id}_1`,
          r.id,
          "/images/rooms/room-placeholder.svg",
          JSON.stringify(r.names),
        ]
      );
    }

    // 4. Seed Pricing Seasons
    const seasons = [
      {
        id: "season_nov_dec_2026",
        name: "Nov–Dec 2026",
        names: {
          ar: "موسم نوفمبر – ديسمبر 2026",
          en: "November – December 2026",
          de: "Saison Nov – Dez 2026",
          fr: "Saison Nov – Déc 2026",
          zh: "2026年11月–12月季",
        },
        startDate: "2026-11-01",
        endDate: "2026-12-31",
        priority: 10,
        notes: "Current winter season rates (Nov–Dec 2026).",
        useJanAprRates: false,
      },
      {
        id: "season_jan_apr_2027",
        name: "Jan–Apr 2027",
        names: {
          ar: "موسم يناير – أبريل 2027",
          en: "January – April 2027",
          de: "Saison Jan – Apr 2027",
          fr: "Saison Jan – Avr 2027",
          zh: "2027年1月–4月旺季",
        },
        startDate: "2027-01-01",
        endDate: "2027-04-30",
        priority: 10,
        notes: "Peak winter & spring season rates (Jan–Apr 2027).",
        useJanAprRates: true,
      },
    ];

    for (const s of seasons) {
      await tx.execute(
        `INSERT INTO pricing_seasons (id, name, names_json, start_date, end_date, priority, is_active, notes)
         VALUES ($1,$2,$3,$4,$5,$6,1,$7)`,
        [s.id, s.name, JSON.stringify(s.names), s.startDate, s.endDate, s.priority, s.notes]
      );

      for (const r of rooms) {
        const priceEgp = s.useJanAprRates ? r.janAprEgp : r.defaultEgp;
        await tx.execute(
          `INSERT INTO seasonal_room_prices (id, season_id, room_type_id, price_egp, price_usd)
           VALUES ($1,$2,$3,$4,$5)`,
          [`srp_${s.id}_${r.id}`, s.id, r.id, priceEgp, r.defaultUsd]
        );
      }
    }

    // 5. Seed Tours & Transfers (16 verified items)
    const unitTour = {
      ar: "لكل جولة",
      en: "per tour",
      de: "pro Tour",
      fr: "par excursion",
      zh: "每次游览",
    };
    const unitPerson = {
      ar: "للفرد",
      en: "per person",
      de: "pro Person",
      fr: "par personne",
      zh: "每人",
    };
    const unitHour = {
      ar: "في الساعة",
      en: "per hour",
      de: "pro Stunde",
      fr: "par heure",
      zh: "每小时",
    };
    const unitTransfer = {
      ar: "لكل توصيلة",
      en: "per transfer",
      de: "pro Transfer",
      fr: "par transfert",
      zh: "每次接送",
    };

    const tours = [
      {
        slug: "abu-simbel-private-tour",
        category: "sightseeing",
        price: 120,
        unit: unitTour,
        titles: {
          ar: "معبد أبو سمبل – رحلة خاصة",
          en: "Abu Simbel Temple – Private Tour",
          de: "Abu-Simbel-Tempel – Privattour",
          fr: "Temple d'Abou Simbel – Visite privée",
          zh: "阿布辛贝神庙 – 私人包车游",
        },
        descriptions: {
          ar: "رحلة خاصة مريحة من الفندق في أسوان إلى معبدي أبو سمبل والعودة.",
          en: "Comfortable private round-trip journey from Keylany Hotel Aswan to the Great Temples of Abu Simbel.",
          de: "Komfortable private Hin- und Rückfahrt vom Keylany Hotel Assuan zu den Tempeln von Abu Simbel.",
          fr: "Trajet privé confortable aller-retour depuis l'hôtel vers les temples d'Abou Simbel.",
          zh: "从酒店出发前往阿布辛贝神庙的舒适私人往返专车游览。",
        },
        notes: {
          ar: "غير شامل تذاكر دخول المعبد.",
          en: "Temple entrance tickets are not included.",
          de: "Eintrittskarten für den Tempel sind nicht enthalten.",
          fr: "Billets d'entrée au temple non inclus.",
          zh: "不含神庙门票。",
        },
      },
      {
        slug: "abu-simbel-sharing-tour",
        category: "sightseeing",
        price: 35,
        unit: unitPerson,
        titles: {
          ar: "معبد أبو سمبل – رحلة جماعية",
          en: "Abu Simbel Temple – Sharing Tour",
          de: "Abu-Simbel-Tempel – Gruppentour",
          fr: "Temple d'Abou Simbel – Visite partagée",
          zh: "阿布辛贝神庙 – 拼团游",
        },
        descriptions: {
          ar: "انضم إلى جولة صباحية مشتركة ومكيفة لزيارة معبد أبو سمبل بسعر اقتصادي.",
          en: "Morning shared air-conditioned transfer from downtown Aswan to Abu Simbel Temples.",
          de: "Morgendlicher klimatisierter Gruppentransfer von Assuan nach Abu Simbel.",
          fr: "Transfert matinal partagé et climatisé d'Assouan vers Abou Simbel.",
          zh: "清晨从阿斯旺市中心出发的空调拼车游览阿布辛贝神庙。",
        },
        notes: {
          ar: "السعر للفرد الواحد؛ الانطلاق صباحاً.",
          en: "Priced per person; early morning departure.",
          de: "Preis pro Person; frühe Abfahrt am Morgen.",
          fr: "Tarif par personne ; départ tôt le matin.",
          zh: "按人计价；清晨出发。",
        },
      },
      {
        slug: "kom-ombo-temple-tour",
        category: "sightseeing",
        price: 60,
        unit: unitTour,
        titles: {
          ar: "جولة معبد كوم أمبو",
          en: "Kom Ombo Temple Tour",
          de: "Kom-Ombo-Tempel Tour",
          fr: "Visite du temple de Kôm Ombo",
          zh: "康翁波神庙游览",
        },
        descriptions: {
          ar: "زيارة المعبد المزدوج الفريد المطل على ضفاف النيل في كوم أمبو.",
          en: "Visit the unique double temple dedicated to Sobek and Horus overlooking the Nile.",
          de: "Besuch des einzigartigen Doppeltempels von Sobek und Horus direkt am Nil.",
          fr: "Visite du temple double unique dédié à Sobek et Horus au bord du Nil.",
          zh: "参观俯瞰尼罗河、供奉鳄鱼神索贝克与荷鲁斯的独特双神庙。",
        },
        notes: {
          ar: "تشمل الانتقالات من وإلى الفندق.",
          en: "Includes round-trip hotel transportation.",
          de: "Inklusive Hin- und Rücktransfer ab Hotel.",
          fr: "Transfert aller-retour depuis l'hôtel inclus.",
          zh: "包含酒店往返接送。",
        },
      },
      {
        slug: "edfu-temple-tour",
        category: "sightseeing",
        price: 40,
        unit: unitTour,
        titles: {
          ar: "جولة معبد إدفو",
          en: "Edfu Temple Tour",
          de: "Edfu-Tempel Tour",
          fr: "Visite du temple d'Edfou",
          zh: "埃德富神庙游览",
        },
        descriptions: {
          ar: "استكشف معبد حورس في إدفو، أحد أفضل المعابد المصرية حفظاً.",
          en: "Explore the Temple of Horus at Edfu, renowned as one of Egypt's best-preserved temples.",
          de: "Entdecken Sie den Horus-Tempel von Edfu, einen der besterhaltenen Tempel Ägyptens.",
          fr: "Découvrez le temple d'Horus à Edfou, l'un des mieux préservés d'Égypte.",
          zh: "探访保存最完好的埃及神庙之一——埃德富荷鲁斯神庙。",
        },
        notes: {
          ar: "التنسيق المباشر لمواعيد الانطلاق عبر الاستقبال.",
          en: "Departure schedule coordinated directly via reception.",
          de: "Abfahrtszeit wird direkt über die Rezeption abgestimmt.",
          fr: "Horaire coordonné directement avec la réception.",
          zh: "出发时间由前台直接协调安排。",
        },
      },
      {
        slug: "kom-ombo-edfu-temples-tour",
        category: "sightseeing",
        price: 90,
        unit: unitTour,
        titles: {
          ar: "جولة معبدي كوم أمبو وإدفو",
          en: "Kom Ombo & Edfu Temples Tour",
          de: "Kom Ombo & Edfu Kombi-Tour",
          fr: "Visite des temples de Kôm Ombo et Edfou",
          zh: "康翁波与埃德富双神庙联游",
        },
        descriptions: {
          ar: "رحلة ليوم كامل تجمع بين زيارة معبد كوم أمبو ومعبد إدفو في مسار واحد.",
          en: "Combined day excursion covering both Kom Ombo and Edfu Temples from Aswan.",
          de: "Kombinierter Tagesausflug ab Assuan zu beiden Tempeln in Kom Ombo und Edfu.",
          fr: "Excursion combinée à la journée couvrant Kôm Ombo et Edfou depuis Assouan.",
          zh: "一日联游行程，从阿斯旺出发一次游览康翁波神庙与埃德富神庙。",
        },
        notes: {
          ar: "العودة إلى فندق الكيلاني في أسوان.",
          en: "Includes return transfer back to Keylany Hotel Aswan.",
          de: "Inklusive Rücktransfer zum Keylany Hotel Assuan.",
          fr: "Retour inclus au Keylany Hotel Aswan.",
          zh: "含返回阿斯旺凯拉尼酒店接送。",
        },
      },
      {
        slug: "kom-ombo-edfu-transfer-luxor",
        category: "sightseeing",
        price: 130,
        unit: unitTour,
        titles: {
          ar: "كوم أمبو وإدفو مع التوصيل إلى الأقصر",
          en: "Kom Ombo & Edfu with Transfer to Luxor",
          de: "Kom Ombo & Edfu mit Transfer nach Luxor",
          fr: "Kôm Ombo & Edfou avec transfert à Louxor",
          zh: "康翁波与埃德富神庙游览并送达卢克索",
        },
        descriptions: {
          ar: "سافر من أسوان إلى الأقصر مع توقفين لزيارة معبدي كوم أمبو وإدفو على الطريق.",
          en: "Travel from Aswan to Luxor with guided sightseeing stops at Kom Ombo and Edfu along the Nile Valley.",
          de: "Fahren Sie von Assuan nach Luxor mit Besichtigungsstopps in Kom Ombo und Edfu.",
          fr: "Voyagez d'Assouan à Louxor avec arrêts à Kôm Ombo et Edfou en route.",
          zh: "从阿斯旺前往卢克索，沿途停靠游览康翁波与埃德富神庙。",
        },
        notes: {
          ar: "توصيل مباشر إلى مقر إقامتك في الأقصر.",
          en: "Direct drop-off at your Luxor hotel or Nile cruise.",
          de: "Direkte Ankunft an Ihrem Hotel oder Schiff in Luxor.",
          fr: "Dépose directe à votre hôtel ou bateau à Louxor.",
          zh: "直接送达您在卢克索的酒店或游轮。",
        },
      },
      {
        slug: "nubian-museum-elephantine-with-boat",
        category: "sightseeing",
        price: 45,
        unit: unitTour,
        titles: {
          ar: "متحف النوبة وجزيرة الفنتين مع فلوكة / مركب",
          en: "Nubian Museum & Elephantine Island with Felucca/Motorboat",
          de: "Nubisches Museum & Elephantine-Insel mit Feluke/Motorboot",
          fr: "Musée de la Nubie & Île Éléphantine avec felouque/bateau",
          zh: "努比亚博物馆与象岛（含帆船/机动船）",
        },
        descriptions: {
          ar: "استكشف التراث النوبي في متحف النوبة وجزيرة الفنتين مع جولة نيلية بالفلوكة أو المركب.",
          en: "Discover Nubian heritage at the Nubian Museum and Elephantine Island complete with a Nile boat crossing.",
          de: "Entdecken Sie das nubische Erbe im Nubischen Museum und auf der Insel Elephantine inklusive Bootsfahrt.",
          fr: "Découvrez le patrimoine nubien au Musée de la Nubie et sur l'île Éléphantine avec traversée en bateau.",
          zh: "游览努比亚博物馆与象岛，并包含尼罗河帆船或机动船往返体验。",
        },
        notes: {
          ar: "رحلة مثالية في قلب النيل بأسوان.",
          en: "Includes boat ride between Aswan Corniche and Elephantine Island.",
          de: "Inklusive Bootsfahrt zur Insel Elephantine.",
          fr: "Traversée en bateau incluse vers l'île Éléphantine.",
          zh: "包含前往象岛的尼罗河船程。",
        },
      },
      {
        slug: "nubian-museum-elephantine-without-boat",
        category: "sightseeing",
        price: 30,
        unit: unitTour,
        titles: {
          ar: "متحف النوبة وجزيرة الفنتين (بدون مركب)",
          en: "Nubian Museum & Elephantine Island without Boat",
          de: "Nubisches Museum & Elephantine-Insel ohne Boot",
          fr: "Musée de la Nubie & Île Éléphantine sans bateau",
          zh: "努比亚博物馆与象岛（不含船）",
        },
        descriptions: {
          ar: "برنامج زيارة متحف النوبة وجزيرة الفنتين بدون حجز المركب الخاص.",
          en: "Guided itinerary covering the Nubian Museum and Elephantine Island (ferry/boat arranged separately).",
          de: "Besuchsprogramm für das Nubische Museum und Elephantine ohne privates Boot.",
          fr: "Programme incluant le Musée de la Nubie et l'île Éléphantine (bateau non inclus).",
          zh: "努比亚博物馆与象岛游览安排（不含私人船只）。",
        },
        notes: {
          ar: "تكلفة تذاكر المتحف والمراكب المحلية تُدفع منفصلة.",
          en: "Museum entry and public ferry fares are separate.",
          de: "Museumseintritt und öffentliche Fähre separat.",
          fr: "Entrée du musée et ferry public à part.",
          zh: "博物馆门票及公共渡轮费用另计。",
        },
      },
      {
        slug: "nile-motorboat-ride",
        category: "sightseeing",
        price: 20,
        unit: unitHour,
        titles: {
          ar: "جولة مركب نهري في النيل",
          en: "Nile Motorboat Ride",
          de: "Motorbootfahrt auf dem Nil",
          fr: "Balade en bateau à moteur sur le Nil",
          zh: "尼罗河机动游船体验",
        },
        descriptions: {
          ar: "استمتع بنزهة نيلية خاصة على متن مركب نهري بين جزر أسوان والصخور الجرانيتية.",
          en: "Private motorboat cruise past Aswan's granite islands and scenic Nile shoreline.",
          de: "Private Motorbootfahrt entlang der Granitinseln und Ufer von Assuan.",
          fr: "Croisière privée en bateau à moteur autour des îles granitiques d'Assouan.",
          zh: "乘坐私人机动船穿梭于阿斯旺花岗岩岛屿与迷人尼罗河畔之间。",
        },
        notes: {
          ar: "السعر للساعة الواحدة.",
          en: "Charged per hour.",
          de: "Preis pro Stunde.",
          fr: "Tarif par heure.",
          zh: "按小时计费。",
        },
      },
      {
        slug: "aga-khan-mausoleum-tour",
        category: "sightseeing",
        price: 25,
        unit: unitTour,
        titles: {
          ar: "جولة ضريح أغاخان",
          en: "Aga Khan Mausoleum Tour",
          de: "Aga-Khan-Mausoleum Tour",
          fr: "Visite du mausolée de l'Aga Khan",
          zh: "阿迦汗陵墓游览",
        },
        descriptions: {
          ar: "زيارة المنطقة المطلة على ضريح أغاخان بالضفة الغربية للنيل في أسوان.",
          en: "Scenic West Bank excursion overlooking the pink-limestone Aga Khan Mausoleum.",
          de: "Ausflug ans Westufer mit Blick auf das rosa Kalkstein-Mausoleum des Aga Khan.",
          fr: "Excursion sur la rive ouest avec vue sur le mausolée de l'Aga Khan.",
          zh: "前往阿斯旺尼罗河西岸，近距离欣赏著名的阿迦汗陵墓风光。",
        },
        notes: {
          ar: "متاح التنسيق لوقت الغروب.",
          en: "Sunset timing available on request.",
          de: "Sonnenuntergangstour auf Anfrage möglich.",
          fr: "Créneau au coucher du soleil disponible sur demande.",
          zh: "可应要求安排日落时段行程。",
        },
      },
      {
        slug: "monastery-of-saint-simeon-tour",
        category: "sightseeing",
        price: 40,
        unit: unitTour,
        titles: {
          ar: "جولة دير الأنبا سمعان",
          en: "Monastery of Saint Simeon Tour",
          de: "Kloster des Heiligen Simeon Tour",
          fr: "Visite du monastère Saint-Siméon",
          zh: "圣西蒙修道院游览",
        },
        descriptions: {
          ar: "زيارة الدير الأثري العريق في صحراء البر الغربي بأسوان.",
          en: "Explore the historic 7th-century desert Monastery of Saint Simeon on Aswan's West Bank.",
          de: "Besuchen Sie das historische Wüstenkloster des Heiligen Simeon am Westufer.",
          fr: "Découvrez le monastère historique Saint-Siméon dans le désert de la rive ouest.",
          zh: "探索位于阿斯旺西岸沙漠的古老圣西蒙修道院遗址。",
        },
        notes: {
          ar: "يشمل التنسيق عبر الاستقبال.",
          en: "Coordinated through hotel reception.",
          de: "Organisation über die Hotelrezeption.",
          fr: "Organisé via la réception de l'hôtel.",
          zh: "由酒店前台协调安排。",
        },
      },
      // Transfers & Transportation (5 verified items)
      {
        slug: "private-transfer-to-luxor",
        category: "transfer",
        price: 120,
        unit: unitTransfer,
        titles: {
          ar: "توصيل خاص إلى الأقصر",
          en: "Private Transfer to Luxor",
          de: "Privattransfer nach Luxor",
          fr: "Transfert privé vers Louxor",
          zh: "卢克索私人专车接送",
        },
        descriptions: {
          ar: "سيارة خاصة مكيفة من فندق الكيلاني بأسوان مباشرة إلى فندقك في الأقصر.",
          en: "Direct private air-conditioned vehicle from Keylany Hotel Aswan to your destination in Luxor.",
          de: "Direkter privater, klimatisierter Transfer vom Keylany Hotel nach Luxor.",
          fr: "Véhicule privé climatisé direct de l'hôtel vers votre adresse à Louxor.",
          zh: "空调私家车从阿斯旺凯拉尼酒店直达您在卢克索的目的地。",
        },
        notes: {
          ar: "توصيل من الباب إلى الباب.",
          en: "Door-to-door private vehicle.",
          de: "Tür-zu-Tür-Privattransfer.",
          fr: "Service porte-à-porte privé.",
          zh: "门到门私人专车服务。",
        },
      },
      {
        slug: "sharing-transfer-to-luxor",
        category: "transfer",
        price: 35,
        unit: unitPerson,
        titles: {
          ar: "توصيل مشترك إلى الأقصر",
          en: "Sharing Transfer to Luxor",
          de: "Gruppentransfer nach Luxor",
          fr: "Transfert partagé vers Louxor",
          zh: "卢克索拼车接送",
        },
        descriptions: {
          ar: "خدمة توصيل مشتركة ومريحة من أسوان إلى الأقصر بسعر اقتصادي للفرد.",
          en: "Economical shared air-conditioned transfer service between Aswan and Luxor.",
          de: "Preiswerter klimatisierter Gruppentransfer zwischen Assuan und Luxor.",
          fr: "Transfert partagé climatisé et économique entre Assouan et Louxor.",
          zh: "经济实惠的阿斯旺至卢克索空调拼车接送服务。",
        },
        notes: {
          ar: "السعر للفرد الواحد.",
          en: "Priced per person.",
          de: "Preis pro Person.",
          fr: "Tarif par personne.",
          zh: "按人计价。",
        },
      },
      {
        slug: "transfer-to-hurghada",
        category: "transfer",
        price: 180,
        unit: unitTransfer,
        titles: {
          ar: "توصيل إلى الغردقة",
          en: "Transfer to Hurghada",
          de: "Transfer nach Hurghada",
          fr: "Transfert vers Hurghada",
          zh: "赫尔格达专车接送",
        },
        descriptions: {
          ar: "رحلة توصيل خاصة مريحة من أسوان مباشرة إلى فنادق ومنتجعات الغردقة.",
          en: "Private long-distance air-conditioned transfer from Aswan to Hurghada Red Sea resorts.",
          de: "Privater klimatisierter Fern-Transfer von Assuan nach Hurghada am Roten Meer.",
          fr: "Transfert privé climatisé longue distance d'Assouan vers Hurghada.",
          zh: "阿斯旺直达红海赫尔格达度假区的长途空调专车接送。",
        },
        notes: {
          ar: "يرجى الحجز المسبق لتأكيد التوقيت.",
          en: "Advance coordination via WhatsApp recommended.",
          de: "Vorherige Abstimmung über WhatsApp empfohlen.",
          fr: "Coordination préalable recommandée via WhatsApp.",
          zh: "建议提前通过 WhatsApp 预约确认。",
        },
      },
      {
        slug: "airport-transfer",
        category: "transfer",
        price: 20,
        unit: unitTransfer,
        titles: {
          ar: "توصيل مطار أسوان",
          en: "Airport Transfer",
          de: "Flughafentransfer Assuan",
          fr: "Transfert Aéroport d'Assouan",
          zh: "阿斯旺机场接送",
        },
        descriptions: {
          ar: "استقبال وتوصيل من وإلى مطار أسوان الدولي (على بُعد حوالي 17 كم) على مدار 24 ساعة.",
          en: "Reliable 24-hour pickup or drop-off between Aswan International Airport and Keylany Hotel.",
          de: "Zuverlässiger 24-Stunden-Transfer zwischen Flughafen Assuan und dem Hotel.",
          fr: "Prise en charge 24h/24 entre l'aéroport international d'Assouan et l'hôtel.",
          zh: "24 小时往返阿斯旺国际机场与凯拉尼酒店的可靠接送服务。",
        },
        notes: {
          ar: "أرسل رقم الرحلة وموعد الوصول للاستقبال.",
          en: "Share your flight number in advance for arrival pickup.",
          de: "Bitte Flugnummer vorab angeben.",
          fr: "Indiquez votre numéro de vol à l'avance.",
          zh: "请提前提供航班号以便安排接机。",
        },
      },
      {
        slug: "train-station-transfer",
        category: "transfer",
        price: 10,
        unit: unitTransfer,
        titles: {
          ar: "توصيل محطة قطار أسوان",
          en: "Train Station Transfer",
          de: "Bahnhofstransfer Assuan",
          fr: "Transfert Gare d'Assouan",
          zh: "阿斯旺火车站接送",
        },
        descriptions: {
          ar: "توصيل سريع ومريح من وإلى محطة قطار أسوان الرئيسية في وسط البلد.",
          en: "Quick pickup or drop-off between Aswan Railway Station and the hotel in downtown Aswan.",
          de: "Schneller Transfer zwischen dem Bahnhof Assuan und dem Hotel im Zentrum.",
          fr: "Transfert rapide entre la gare d'Assouan et l'hôtel au centre-ville.",
          zh: "阿斯旺火车站与市中心酒店之间的快捷接送服务。",
        },
        notes: {
          ar: "متاح لجميع مواعيد القطارات.",
          en: "Available for all daytime and sleeper train arrivals.",
          de: "Für alle Tages- und Nachtzüge verfügbar.",
          fr: "Disponible pour tous les trains de jour et de nuit.",
          zh: "全天候适用于日间列车及夜间卧铺列车。",
        },
      },
    ];

    let tourOrder = 1;
    for (const t of tours) {
      await tx.execute(
        `INSERT INTO tours (
          id, slug, category, titles_json, descriptions_json, notes_json,
          price, currency, pricing_unit_json, image_url, is_active, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,'USD',$8,'/images/tours/tour-placeholder.svg',1,$9)`,
        [
          `tour_${tourOrder}`,
          t.slug,
          t.category,
          JSON.stringify(t.titles),
          JSON.stringify(t.descriptions),
          JSON.stringify(t.notes),
          t.price,
          JSON.stringify(t.unit),
          tourOrder,
        ]
      );
      tourOrder += 1;
    }

    // 6. Seed Initial Gallery Placeholders (clearly marked replaceable)
    const galleryItems = [
      {
        id: "gal_hero_1",
        category: "hotel",
        url: "/images/hotel/hero-placeholder.svg",
        title: {
          ar: "الواجهة الرئيسية والاستقبال (صورة مؤقتة)",
          en: "Hotel Exterior & Reception (Placeholder)",
          de: "Hotelansicht & Rezeption (Platzhalter)",
          fr: "Façade & Réception de l'hôtel (Aperçu)",
          zh: "酒店外观与前台（占位图）",
        },
      },
      {
        id: "gal_room_1",
        category: "rooms",
        url: "/images/rooms/room-placeholder.svg",
        title: {
          ar: "نموذج الغرف المكيفة (صورة مؤقتة)",
          en: "Air-Conditioned Guest Rooms (Placeholder)",
          de: "Klimatisierte Gästezimmer (Platzhalter)",
          fr: "Chambres climatisées (Aperçu)",
          zh: "空调客房展示（占位图）",
        },
      },
      {
        id: "gal_gallery_1",
        category: "gallery",
        url: "/images/gallery/gallery-placeholder.svg",
        title: {
          ar: "مساحات الضيافة في وسط أسوان (صورة مؤقتة)",
          en: "Downtown Aswan Hospitality Spaces (Placeholder)",
          de: "Aufenthaltsbereiche im Zentrum von Assuan (Platzhalter)",
          fr: "Espaces d'accueil au centre d'Assouan (Aperçu)",
          zh: "阿斯旺市中心酒店公共空间（占位图）",
        },
      },
      {
        id: "gal_tours_1",
        category: "tours",
        url: "/images/tours/tour-placeholder.svg",
        title: {
          ar: "رحلات النيل ومعابد أسوان (صورة مؤقتة)",
          en: "Nile Excursions & Temple Tours (Placeholder)",
          de: "Nil-Ausflüge & Tempeltouren (Platzhalter)",
          fr: "Excursions sur le Nil & Temples (Aperçu)",
          zh: "尼罗河游船与神庙之旅（占位图）",
        },
      },
    ];

    let gOrder = 1;
    for (const g of galleryItems) {
      await tx.execute(
        `INSERT INTO gallery_images (id, category, image_url, title_json, alt_json, is_placeholder, is_active, sort_order)
         VALUES ($1,$2,$3,$4,$5,1,1,$6)`,
        [g.id, g.category, g.url, JSON.stringify(g.title), JSON.stringify(g.title), gOrder]
      );
      gOrder += 1;
    }

    // 7. Seed FAQs in 5 Languages
    const faqs = [
      {
        id: "faq_1",
        questions: {
          ar: "ما هي مواعيد تسجيل الوصول والمغادرة؟",
          en: "What are the check-in and check-out times?",
          de: "Wie sind die Check-in- und Check-out-Zeiten?",
          fr: "Quels sont les horaires d'arrivée et de départ ?",
          zh: "入住和退房时间是什么时候？",
        },
        answers: {
          ar: "تسجيل الوصول يبدأ من الساعة 1:00 ظهراً، وتسجيل المغادرة حتى الساعة 11:00 صباحاً. يعمل مكتب الاستقبال على مدار 24 ساعة لمساعدتك.",
          en: "Check-in is from 1:00 PM and check-out is until 11:00 AM. Our reception desk operates 24 hours a day to assist with late arrivals.",
          de: "Der Check-in ist ab 13:00 Uhr und der Check-out bis 11:00 Uhr. Unsere Rezeption ist rund um die Uhr besetzt.",
          fr: "L'arrivée s'effectue à partir de 13h00 et le départ jusqu'à 11h00. Notre réception est ouverte 24h/24.",
          zh: "入住时间为下午 1:00 起，退房时间为上午 11:00 前。酒店前台提供 24 小时接待服务。",
        },
      },
      {
        id: "faq_2",
        questions: {
          ar: "كيف تتم عملية الحجز والتأكيد في فندق الكيلاني؟",
          en: "How does the booking request and confirmation process work?",
          de: "Wie funktioniert der Buchungsanfrage- und Bestätigungsprozess?",
          fr: "Comment fonctionne la demande et la confirmation de réservation ?",
          zh: "酒店预订申请与确认流程是怎样的？",
        },
        answers: {
          ar: "بعد إرسال طلب الحجز عبر الموقع والواتساب، يقوم فريق الاستقبال بمراجعة التوافر وإرسال تعليمات العربون. يصبح الحجز مؤكداً فقط بعد استلام العربون والتحقق منه من قِبل الموظفين.",
          en: "Submitting a request on our website or via WhatsApp does not automatically confirm a reservation. Reception reviews availability, approves your request, and shares deposit instructions. Your booking is confirmed once the deposit is received and verified by staff.",
          de: "Eine Anfrage über unsere Website oder WhatsApp bestätigt die Buchung noch nicht automatisch. Die Rezeption prüft die Verfügbarkeit und sendet Anzahlungsdetails. Erst nach Zahlungseingang und Prüfung wird die Buchung bestätigt.",
          fr: "L'envoi d'une demande sur le site ou via WhatsApp ne confirme pas automatiquement le séjour. La réception vérifie la disponibilité et envoie les instructions d'acompte. La réservation est confirmée après vérification du dépôt par notre équipe.",
          zh: "通过网站或 WhatsApp 提交申请不会自动确认预订。前台核实房态并批准后将发送定金说明，工作人员核实收到定金后预订才正式确认。",
        },
      },
      {
        id: "faq_3",
        questions: {
          ar: "لماذا تختلف الأسعار بين الضيوف المصريين والأجانب؟",
          en: "Why do Egyptian and international guests select separate currencies?",
          de: "Warum wählen ägyptische und internationale Gäste getrennte Währungen?",
          fr: "Pourquoi les tarifs sont-ils affichés en EGP pour les Égyptiens et en USD pour les étrangers ?",
          zh: "为什么埃及宾客与国际宾客使用不同的报价币种？",
        },
        answers: {
          ar: "يوفر الفندق تسعيراً مخصصاً للضيوف المصريين بالجنيه المصري (EGP) وللضيوف الأجانب بالدولار الأمريكي (USD) دون خلط العملات أو التحويل التلقائي.",
          en: "We publish dedicated domestic rates in Egyptian Pounds (EGP) for Egyptian guests and international rates in US Dollars (USD) for non-Egyptian guests, with transparent seasonal pricing and no currency mixing.",
          de: "Wir führen separate Tarife in Ägyptischen Pfund (EGP) für ägyptische Gäste und in US-Dollar (USD) für internationale Gäste – klar getrennt nach Saison.",
          fr: "Nous appliquons des tarifs dédiés en livres égyptiennes (EGP) pour les résidents égyptiens et en dollars américains (USD) pour les visiteurs internationaux, sans mélange de devises.",
          zh: "酒店为埃及本地宾客提供埃及镑 (EGP) 定价，为国际宾客提供美元 (USD) 定价，按季透明计费且不混用币种。",
        },
      },
      {
        id: "faq_4",
        questions: {
          ar: "هل يتوفر توصيل من مطار أسوان أو محطة القطار؟",
          en: "Do you offer airport and train station transfers?",
          de: "Bieten Sie Transfers vom Flughafen und Bahnhof an?",
          fr: "Proposez-vous des transferts depuis l'aéroport et la gare ?",
          zh: "酒店是否提供机场和火车站接送服务？",
        },
        answers: {
          ar: "نعم، نقدم خدمة توصيل مطار أسوان مقابل 20 دولار وتوصيل محطة قطار أسوان مقابل 10 دولار، بالإضافة إلى رحلات أبو سمبل وكوم أمبو وإدفو والأقصر.",
          en: "Yes. Airport transfers are available for $20 and Aswan Train Station transfers for $10, alongside sightseeing tours to Abu Simbel, Kom Ombo, Edfu, and Luxor transfers.",
          de: "Ja, Flughafentransfers kosten 20 $ und Bahnhofstransfers 10 $. Zudem organisieren wir Touren nach Abu Simbel, Kom Ombo, Edfu und Luxor.",
          fr: "Oui, le transfert aéroport est proposé à 20 $ et le transfert gare à 10 $, en plus des excursions vers Abou Simbel, Kôm Ombo, Edfou et Louxor.",
          zh: "是的，酒店提供阿斯旺机场接送（$20）和火车站接送（$10），并可安排阿布辛贝、康翁波、埃德富及卢克索线路。",
        },
      },
    ];

    let fOrder = 1;
    for (const f of faqs) {
      await tx.execute(
        `INSERT INTO faqs (id, questions_json, answers_json, is_active, sort_order)
         VALUES ($1,$2,$3,1,$4)`,
        [f.id, JSON.stringify(f.questions), JSON.stringify(f.answers), fOrder]
      );
      fOrder += 1;
    }
  });
}
