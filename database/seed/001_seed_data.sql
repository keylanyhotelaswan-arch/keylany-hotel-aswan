-- Keylany Hotel Aswan — Reference SQL Seed Data (PostgreSQL & SQLite compatible)
-- Note: The TypeScript runtime bootstrapper (src/lib/seed.ts) also invokes transactional seeding
-- with hashed passwords and structured JSON localization payloads.

INSERT INTO site_settings (key, value_json) VALUES
  ('hotel_profile', '{"name":"KEYLANY HOTEL ASWAN","arabicName":"فندق الكيلاني – أسوان","phone":"+20 1124809095","whatsappNumber":"201124809095","whatsappUrl":"https://wa.me/201124809095","mapsUrl":"https://maps.app.goo.gl/xn8ffyFWcqvCG46H9","addressEn":"25 El Keylany Street, New Street, next to El Keylany Shrine and opposite Dark Store, Downtown Aswan, Egypt.","addressAr":"25 شارع الكيلاني، الشارع الجديد، بجوار مقام الكيلاني، أمام دارك استور، وسط البلد، أسوان، مصر.","checkIn":"1:00 PM","checkOut":"11:00 AM","email":"reservations@keylanyhotel.com"}')
ON CONFLICT (key) DO NOTHING;
