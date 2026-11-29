import type { Locale } from "@/types/hotel";

export interface BookingRulesMessages {
  roomCapacityBadge: string;
  unitsInHotel: string;
  availableForDates: string;
  unavailableForDates: string;
  coupleRuleTitle: string;
  coupleRuleDesc: string;
  coupleRuleCheckbox: string;
  coupleRuleRequiredError: string;
  coupleNoChildrenError: string;
  singleRoomCoupleTag: string;
  exclusiveSingleUnitTag: string;
}

export const BOOKING_RULES_I18N: Record<Locale, BookingRulesMessages> = {
  ar: {
    roomCapacityBadge: "الحد الأقصى للاستيعاب:",
    unitsInHotel: "إجمالي الوحدات بالفندق:",
    availableForDates: "متاح في هذه التواريخ:",
    unavailableForDates:
      "لا توجد غرف متاحة من هذا النوع في التواريخ المختارة (تداخل حجز أو صيانة).",
    coupleRuleTitle: "شرط الغرفة المفردة لـ 2 أفراد",
    coupleRuleDesc:
      "الغرفة المفردة مناسبة لفرد واحد، ويمكن حجزها لفردين فقط إذا كانا زوجاً وزوجته ويشتركان في سرير واحد. لا يُسمح بحجزها لفردين غير زوجين.",
    coupleRuleCheckbox:
      "أؤكد أن النزيلين زوج وزوجته ويشتركان في سرير واحد داخل الغرفة المفردة",
    coupleRuleRequiredError:
      "لحجز الغرفة المفردة لفردين، يجب تأكيد أنهما زوج وزوجته على سرير واحد. غير الزوجين يرجى اختيار غرفة مزدوجة.",
    coupleNoChildrenError:
      "الغرفة المفردة تستوعب بحد أقصى بالغين (زوج وزوجته) بدون أطفال إضافيين.",
    singleRoomCoupleTag: "1 فرد (أو زوج وزوجته على سرير واحد)",
    exclusiveSingleUnitTag: "متوفر وحدة واحدة فقط بالفندق",
  },
  en: {
    roomCapacityBadge: "Max capacity:",
    unitsInHotel: "Hotel inventory:",
    availableForDates: "Available for selected dates:",
    unavailableForDates:
      "No units of this room type are available for the selected dates (overlapping booking or block).",
    coupleRuleTitle: "Single Room 2-Guest Condition",
    coupleRuleDesc:
      "The Single Room accommodates 1 guest, or 2 guests ONLY if they are a married couple sharing one bed. Two non-couple guests cannot book a Single Room.",
    coupleRuleCheckbox:
      "I confirm the 2 guests are a married couple sharing one bed in this Single Room",
    coupleRuleRequiredError:
      "Single Room for 2 guests requires confirming they are a married couple sharing one bed. Otherwise please select a Double Room.",
    coupleNoChildrenError:
      "Single Room accommodates at most 2 adults (married couple) with no extra children.",
    singleRoomCoupleTag: "1 Guest (or married couple sharing 1 bed)",
    exclusiveSingleUnitTag: "Only 1 unit in the hotel",
  },
  de: {
    roomCapacityBadge: "Max. Belegung:",
    unitsInHotel: "Bestand im Hotel:",
    availableForDates: "Verfügbar für gewählte Daten:",
    unavailableForDates:
      "Für die gewählten Daten sind keine Einheiten dieser Kategorie verfügbar.",
    coupleRuleTitle: "Einzelzimmer-Bedingung für 2 Personen",
    coupleRuleDesc:
      "Das Einzelzimmer ist für 1 Person geeignet oder für 2 Personen NUR als Ehepaar in einem Bett.",
    coupleRuleCheckbox:
      "Ich bestätige, dass die 2 Gäste ein Ehepaar sind und sich ein Bett teilen",
    coupleRuleRequiredError:
      "Bitte bestätigen Sie die Ehepaar-Bedingung oder wählen Sie ein Doppelzimmer.",
    coupleNoChildrenError:
      "Das Einzelzimmer bietet maximal Platz für 2 Erwachsene (Ehepaar).",
    singleRoomCoupleTag: "1 Gast (oder Ehepaar in 1 Bett)",
    exclusiveSingleUnitTag: "Nur 1 Einheit im Hotel verfügbar",
  },
  fr: {
    roomCapacityBadge: "Capacité max. :",
    unitsInHotel: "Unités dans l'hôtel :",
    availableForDates: "Disponible pour ces dates :",
    unavailableForDates:
      "Aucune unité de ce type n'est disponible aux dates sélectionnées.",
    coupleRuleTitle: "Condition Chambre Simple pour 2 personnes",
    coupleRuleDesc:
      "La Chambre Simple accueille 1 personne, ou 2 personnes UNIQUEMENT s'il s'agit d'un couple marié partageant un seul lit.",
    coupleRuleCheckbox:
      "Je confirme que les 2 voyageurs sont un couple marié partageant un seul lit",
    coupleRuleRequiredError:
      "Veuillez confirmer la condition couple marié ou choisir une Chambre Double.",
    coupleNoChildrenError:
      "La Chambre Simple accueille au maximum 2 adultes (couple marié).",
    singleRoomCoupleTag: "1 pers. (ou couple marié sur 1 lit)",
    exclusiveSingleUnitTag: "1 seule unité dans l'hôtel",
  },
  zh: {
    roomCapacityBadge: "最大容纳人数：",
    unitsInHotel: "酒店房间总数：",
    availableForDates: "所选日期剩余可订：",
    unavailableForDates: "所选日期该房型已满或已被占用，无法预订。",
    coupleRuleTitle: "单人间 2 人入住特别说明",
    coupleRuleDesc:
      "单人间适合 1 位宾客入住；仅在夫妻双方合用一张床的情况下允许 2 人入住，不支持非夫妻关系的两位宾客预订。",
    coupleRuleCheckbox: "本人确认 2 位入住宾客为夫妻关系且合用一张床",
    coupleRuleRequiredError:
      "单人间预订 2 人入住需确认夫妻合床条件；非夫妻宾客请选择双人间。",
    coupleNoChildrenError: "单人间最多容纳 2 位成人（夫妻），不可额外加住儿童。",
    singleRoomCoupleTag: "1人（或夫妻合用1张床）",
    exclusiveSingleUnitTag: "全酒店仅设 1 间",
  },
};
