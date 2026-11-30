"use client";

import React, { useEffect, useRef, useState } from "react";
import { Compass, ExternalLink, LocateFixed, Map as MapIcon } from "lucide-react";
import { OFFICIAL_HOTEL_COORDS, OFFICIAL_HOTEL_MAPS_URL } from "@/config/hotel";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { pickLocalized } from "@/features/localization/dictionary";
import type {
  AttractionCategory,
  AswanAttraction,
  HotelProfileSettings,
  Locale,
} from "@/types/hotel";

const CATEGORY_COLORS: Record<AttractionCategory, string> = {
  monuments: "#0F2942",
  islands_nature: "#059669",
  nubian_heritage: "#B84A27",
  markets_leisure: "#003580",
  transport: "#475569",
};

export function InteractiveAswanMap({
  attractions,
  profile,
  locale,
  onSelectAttraction,
}: {
  attractions: AswanAttraction[];
  profile: HotelProfileSettings;
  locale: Locale;
  onSelectAttraction?: (attr: AswanAttraction) => void;
}) {
  const copy = getLocationPortalCopy(locale);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<import("leaflet").Map | null>(null);
  const [mapMode, setMapMode] = useState<"osm" | "google">("osm");
  const [filterCat, setFilterCat] = useState<"all" | AttractionCategory>("all");

  const hotelLat = profile.latitude ?? OFFICIAL_HOTEL_COORDS.lat;
  const hotelLng = profile.longitude ?? OFFICIAL_HOTEL_COORDS.lng;
  const hotelMapsUrl = profile.mapsUrl || OFFICIAL_HOTEL_MAPS_URL;
  const filtered =
    filterCat === "all"
      ? attractions
      : attractions.filter((a) => a.category === filterCat);

  useEffect(() => {
    if (mapMode !== "osm") return;
    let active = true;

    async function initMap() {
      const L = (await import("leaflet")).default;
      if (!active || !mapContainerRef.current) return;

      // Ensure Leaflet stylesheet is present cleanly without duplicating links
      if (!document.getElementById("leaflet-css-cdn")) {
        const link = document.createElement("link");
        link.id = "leaflet-css-cdn";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [hotelLat, hotelLng],
        zoom: 13,
        scrollWheelZoom: false,
      });
      leafletMapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      // Hotel Hero Pin (Distinct Gold + Navy Marker)
      const hotelIcon = L.divIcon({
        className: "keylany-hotel-marker",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#C59B27;border:3px solid #0F2942;color:#0F2942;font-weight:900;font-size:15px;box-shadow:0 6px 16px rgba(15,41,66,0.45);">★</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const hotelPopupHtml = `
        <div style="min-width:210px;font-family:system-ui,sans-serif;direction:${locale === "ar" ? "rtl" : "ltr"};">
          <strong style="color:#0F2942;font-size:13px;">${profile.name}</strong><br/>
          <span style="font-size:11px;color:#475569;">${locale === "ar" ? profile.addressAr : profile.addressEn}</span><br/>
          <a href="${hotelMapsUrl}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;margin-top:8px;padding:5px 10px;border-radius:8px;background:#C59B27;color:#0F2942;font-weight:700;font-size:11px;text-decoration:none;">
            ${copy.openMapsBtn} ↗
          </a>
        </div>
      `;
      L.marker([hotelLat, hotelLng], { icon: hotelIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(hotelPopupHtml)
        .openPopup();

      // Landmark Markers
      filtered.forEach((item) => {
        const color = CATEGORY_COLORS[item.category] || "#0F2942";
        const icon = L.divIcon({
          className: "aswan-poi-marker",
          html: `<div style="width:24px;height:24px;border-radius:9999px;background:${color};border:2.5px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.35);"></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const name = pickLocalized(item.names, locale);
        const walkStr = item.walkTime ? pickLocalized(item.walkTime, locale) : "";
        const driveStr = item.driveTime ? pickLocalized(item.driveTime, locale) : "";
        const timeText = [walkStr, driveStr].filter(Boolean).join(" · ");

        const popupEl = document.createElement("div");
        popupEl.style.minWidth = "220px";
        popupEl.style.fontFamily = "system-ui, sans-serif";
        popupEl.style.direction = locale === "ar" ? "rtl" : "ltr";
        popupEl.innerHTML = `
          <div style="font-weight:800;color:#0F2942;font-size:13px;margin-bottom:4px;">${name}</div>
          <div style="font-size:11px;color:#92400e;font-weight:700;margin-bottom:4px;">
            ${item.distanceLabel} ${timeText ? `· ${timeText}` : ""}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
            <a href="${item.mapsUrl}" target="_blank" rel="noopener noreferrer"
               style="padding:4px 9px;border-radius:7px;background:#0F2942;color:#ffffff;font-weight:700;font-size:11px;text-decoration:none;">
              ${copy.directionsBtn} ↗
            </a>
            <a href="/explore/${item.slug}"
               style="padding:4px 9px;border-radius:7px;background:#f4ede0;color:#0F2942;font-weight:700;font-size:11px;text-decoration:none;border:1px solid #d6c5a0;">
              ${copy.fullGuideBtn}
            </a>
          </div>
        `;

        const marker = L.marker([item.latitude, item.longitude], { icon }).addTo(map);
        marker.bindPopup(popupEl);
        if (onSelectAttraction) {
          marker.on("dblclick", () => onSelectAttraction(item));
        }
      });
    }

    void initMap();

    return () => {
      active = false;
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [mapMode, filterCat, hotelLat, hotelLng, hotelMapsUrl, locale, profile, filtered, copy, onSelectAttraction]);

  function focusDowntown() {
    if (!leafletMapRef.current) return;
    leafletMapRef.current.setView([hotelLat, hotelLng], 14, { animate: true });
  }

  function showAllAswan() {
    if (!leafletMapRef.current) return;
    leafletMapRef.current.setView([24.045, 32.885], 11, { animate: true });
  }

  return (
    <div
      data-testid="interactive-aswan-map"
      className="rounded-3xl border border-gold-300/70 bg-white p-4 sm:p-6 shadow-card space-y-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-navy-900 flex items-center gap-2">
            <Compass className="h-5 w-5 text-gold-600 shrink-0" />
            <span>{copy.mapHeading}</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{copy.mapSubheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMapMode("osm")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              mapMode === "osm"
                ? "bg-navy-900 text-white shadow-sm"
                : "border border-sand-200 bg-sand-50 text-navy-900 hover:bg-gold-50"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>{copy.mapModeOsm}</span>
          </button>
          <button
            type="button"
            onClick={() => setMapMode("google")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              mapMode === "google"
                ? "bg-navy-900 text-white shadow-sm"
                : "border border-sand-200 bg-sand-50 text-navy-900 hover:bg-gold-50"
            }`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{copy.mapModeGoogle}</span>
          </button>
        </div>
      </div>

      {mapMode === "osm" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-sand-200 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", "monuments", "islands_nature", "nubian_heritage", "markets_leisure", "transport"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`rounded-full px-3 py-1 font-semibold transition ${
                      filterCat === cat
                        ? "bg-gold-500 text-navy-950 font-bold"
                        : "bg-sand-50 text-slate-700 hover:bg-sand-100"
                    }`}
                  >
                    {cat === "all" ? copy.allCategories : copy.categories[cat]}
                  </button>
                )
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={focusDowntown}
                className="inline-flex items-center gap-1 rounded-lg border border-sand-300 bg-white px-2.5 py-1 font-semibold text-navy-900 hover:border-gold-400"
              >
                <LocateFixed className="h-3.5 w-3.5 text-gold-600" />
                <span>{copy.mapFocusDowntown}</span>
              </button>
              <button
                type="button"
                onClick={showAllAswan}
                className="inline-flex items-center gap-1 rounded-lg border border-sand-300 bg-white px-2.5 py-1 font-semibold text-navy-900 hover:border-gold-400"
              >
                <span>{copy.mapShowAll}</span>
              </button>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            className="h-[360px] sm:h-[430px] w-full overflow-hidden rounded-2xl border border-sand-200 z-[1]"
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5 text-navy-900 font-bold">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#C59B27] border border-[#0F2942] text-[9px]">
                ★
              </span>
              {copy.mapHotelLegend}
            </span>
            {(["monuments", "islands_nature", "nubian_heritage", "markets_leisure", "transport"] as const).map(
              (cat) => (
                <span key={cat} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-3 w-3 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                  />
                  {copy.categories[cat]}
                </span>
              )
            )}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-sand-200 bg-sand-100">
            <iframe
              title="Keylany Hotel Aswan Google Maps Embed"
              src={`https://www.google.com/maps?q=Keylany+Hotel+Aswan,+${hotelLat},${hotelLng}&z=16&output=embed`}
              loading="lazy"
              className="h-[380px] sm:h-[440px] w-full border-0"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-600">
              {locale === "ar" ? profile.addressAr : profile.addressEn}
            </span>
            <a
              href={hotelMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold !py-2 !px-4 !text-xs font-extrabold"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{copy.openMapsBtn}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
