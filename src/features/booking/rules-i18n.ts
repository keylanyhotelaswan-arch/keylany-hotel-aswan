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
  it: {
    roomCapacityBadge: "Capacità max:",
    unitsInHotel: "Unità in hotel:",
    availableForDates: "Disponibile per le date scelte:",
    unavailableForDates:
      "Nessuna unità di questa tipologia è disponibile per le date selezionate.",
    coupleRuleTitle: "Condizione Camera Matrimoniale / Singola per 2 ospiti",
    coupleRuleDesc:
      "La Camera Singola / Letto Grande ospita 1 persona oppure 2 persone SOLO se coppia sposata nello stesso letto.",
    coupleRuleCheckbox:
      "Confermo che i 2 ospiti sono una coppia sposata che condivide un unico letto",
    coupleRuleRequiredError:
      "Per 2 ospiti in Camera Singola è necessario confermare la condizione coppia sposata, altrimenti scegli una Camera Doppia.",
    coupleNoChildrenError:
      "La Camera Singola / Letto Grande ospita al massimo 2 adulti (coppia sposata) senza bambini extra.",
    singleRoomCoupleTag: "1 Ospite (o coppia sposata in 1 letto)",
    exclusiveSingleUnitTag: "Solo 1 unità disponibile in hotel",
  },
  es: {
    roomCapacityBadge: "Capacidad máx.:",
    unitsInHotel: "Unidades en el hotel:",
    availableForDates: "Disponible para las fechas elegidas:",
    unavailableForDates:
      "No hay unidades disponibles de esta categoría en las fechas seleccionadas.",
    coupleRuleTitle: "Condición Habitación Cama Grande para 2 huéspedes",
    coupleRuleDesc:
      "La Habitación Individual / Cama Grande admite 1 persona o 2 personas ÚNICAMENTE si son matrimonio compartiendo una cama.",
    coupleRuleCheckbox:
      "Confirmo que los 2 huéspedes son matrimonio y comparten una cama",
    coupleRuleRequiredError:
      "Para 2 huéspedes en esta habitación debe confirmar que son pareja casada; de lo contrario, elija Habitación Doble.",
    coupleNoChildrenError:
      "La Habitación Individual / Cama Grande admite un máximo de 2 adultos (matrimonio) sin niños adicionales.",
    singleRoomCoupleTag: "1 Huésped (o pareja casada en 1 cama)",
    exclusiveSingleUnitTag: "Solo 1 unidad disponible en el hotel",
  },
};
