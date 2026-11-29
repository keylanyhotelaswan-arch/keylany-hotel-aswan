import { BOOKING_RULES_I18N } from "@/features/booking/rules-i18n";
import type { TranslationBundle } from "@/features/localization/dictionary";
import type { Locale, RoomType } from "@/types/hotel";

/**
 * Formats a consistent, policy-accurate room capacity summary across all pages.
 * Single / Large Bed rooms explicitly state 1 adult or 1 married couple sharing one bed.
 */
export function formatRoomCapacityLabel(
  room: Pick<RoomType, "allowCoupleSharedBed" | "maxOccupancy">,
  locale: Locale,
  t: TranslationBundle
): string {
  if (room.allowCoupleSharedBed) {
    return (BOOKING_RULES_I18N[locale] ?? BOOKING_RULES_I18N.en)
      .singleRoomCoupleTag;
  }
  return `${t.rooms.upToGuests} ${room.maxOccupancy}`;
}
