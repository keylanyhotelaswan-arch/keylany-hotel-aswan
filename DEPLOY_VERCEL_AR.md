# دليل النشر الإنتاجي على استضافة Vercel — فندق الكيلاني أسوان

تم تجهيز المشروع بالكامل للعمل مباشرةً على **Vercel** + قاعدة بيانات **PostgreSQL** (مثل **Supabase** أو **Neon** أو **Vercel Postgres**)، مع نقل كافة البيانات الحالية والـ **223 صورة المعتمدة** دون أي فقدان.

---

## الخطوة 1: إنشاء قاعدة بيانات PostgreSQL مجانية (Supabase أو Neon)
1. أنشئ مشروعاً جديداً في **Supabase** (يُفضّل منطقة **Frankfurt `eu-central-1`** لأنها الأقرب لمصر) أو **Neon**.
2. انسخ رابط الاتصال **`DATABASE_URL`** (يبدأ بـ `postgresql://...`).

## الخطوة 2: ترحيل كل البيانات والأسعار والصور من SQLite إلى PostgreSQL
من مجلد المشروع على جهازك، شغّل الأوامر التالية في PowerShell:

```powershell
$env:DATABASE_URL="postgresql://YOUR_CONNECTION_STRING_HERE"
npm.cmd run db:migrate:postgres
```

سيقوم السكريبت [migrate-sqlite-to-postgres.mjs](scripts/migrate-sqlite-to-postgres.mjs) تلقائياً بـ:
- إنشاء جميع الجداول (`001` و `002` و `003`) وتحديث القيود والأعمدة في PostgreSQL.
- نقل جميع الغرف (25 وحدة) والأسعار والمواسم والحجوزات والرحلات والصور والـ SEO والإعدادات من [data/keylany.db](data/keylany.db) بالكامل.

---

## الخطوة 3: رفع المشروع على GitHub ثم ربطه بـ Vercel
1. ارفع مجلد المشروع على مستودع GitHub خاص (Private Repo).  
   *(تم تعديل `.gitignore` ليشمل مجلد `public/images/uploads/` بحيث تُرفع جميع الصور الحالية البالغة ~42 ميجابايت مع المشروع وتُعرض فوراً من شبكة Vercel).*
2. افتح [vercel.com/new](https://vercel.com/new) واختر المستودع.
3. أضف متغيرات البيئة التالية (**Environment Variables**) في إعدادات مشروع Vercel:

| المتغير | القيمة الموصى بها |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | رابط موقعك النهائي مثل `https://keylanyhotel.com` (أو رابط `.vercel.app` مؤقتاً) |
| `DB_DRIVER` | `postgres` |
| `DATABASE_URL` | رابط PostgreSQL / Supabase الخاص بك |
| `AUTH_SECRET` | نص عشوائي طويل من 64 حرفاً (لتأمين جلسات الأدمن) |
| `ADMIN_SEED_DISABLED` | `true` (بعد إتمام خطوة الترحيل الأولى) |
| `BLOB_READ_WRITE_TOKEN` | *(اختياري — لرفع صور جديدة لاحقاً من لوحة الإدارة على Vercel Blob؛ أو استخدم `STORAGE_PROVIDER=supabase` + `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`)* |

4. اضغط **Deploy** — ملف [vercel.json](vercel.json) مضبوط على منطقة `fra1` وملف [next.config.ts](next.config.ts) مضبوط على تضمين `database/migrations/**/*` ودعم روابط الصور السحابية.

---

## الخطوة 4: بعد التشغيل على Vercel
1. افتح `/admin` على رابط Vercel الجديد وسجّل الدخول ثم غيّر كلمة مرور `ابوسندس` من تبويب **الموظفون وسجل التدقيق**.
2. افتح تبويب **صحة الموقع والتحسينات** وشغّل فحصاً جديداً للتأكد من اتصال PostgreSQL (`Connected (POSTGRES)`) وخلو الموقع من تنبيهات الإنتاج.
3. اربط الدومين الرسمي للفندق (مثل `keylanyhotel.com`) من **Vercel → Settings → Domains** وسيصدر Vercel شهادة HTTPS/SSL تلقائياً، ليفتح الموقع من **كل موبايل وجهاز في العالم** وبشكل فوري بالـ QR Code.
