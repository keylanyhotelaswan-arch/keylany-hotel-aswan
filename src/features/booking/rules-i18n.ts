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
    coupleRuleTitle: "شرط غرفة لارج بيد لـ 2 أفراد",
    coupleRuleDesc:
      "غرفة لارج بيد تناسب فرداً واحداً بـ 900 ج.م، ويمكن حجزها لفردين (زوج وزوجته على سرير واحد) ليُحتسب السعر تلقائياً بسعر الغرفة الدبل. لا يُسمح بها لغير الزوجين.",
    coupleRuleCheckbox:
      "أؤكد أن النزيلين زوج وزوجته ويشتركان في سرير واحد داخل غرفة لارج بيد",
    coupleRuleRequiredError:
      "لحجز غرفة لارج بيد لفردين، يجب تأكيد أنهما زوج وزوجته على سرير واحد. غير الزوجين يرجى اختيار غرفة دبل.",
    coupleNoChildrenError:
      "غرفة لارج بيد تستوعب بحد أقصى بالغين (زوج وزوجته) بدون أطفال إضافيين.",
    singleRoomCoupleTag: "فرد 1 (900 ج.م) أو زوجين (سعر الدبل)",
    exclusiveSingleUnitTag: "متوفر وحدة واحدة فقط بالفندق",
  },
  en: {
    roomCapacityBadge: "Max capacity:",
    unitsInHotel: "Hotel inventory:",
    availableForDates: "Available for selected dates:",
    unavailableForDates:
      "No units of this room type are available for the selected dates (overlapping booking or block).",
    coupleRuleTitle: "Large Bed Room 2-Guest Policy",
    coupleRuleDesc:
      "The Large Bed Room accommodates 1 guest at 900 EGP/night, or 2 guests (married couple sharing one bed) automatically matched to the Double Room rate. Two non-couple guests must book a Double Room.",
    coupleRuleCheckbox:
      "I confirm the 2 guests are a married couple sharing one bed in this Large Bed Room",
    coupleRuleRequiredError:
      "Large Bed Room for 2 guests requires confirming they are a married couple sharing one bed. Otherwise please select a Double Room.",
    coupleNoChildrenError:
      "Large Bed Room accommodates at most 2 adults (married couple) with no extra children.",
    singleRoomCoupleTag: "1 Guest (900 EGP) or Married Couple (Double Rate)",
    exclusiveSingleUnitTag: "Only 1 unit in the hotel",
  },
  it: {
    roomCapacityBadge: "Capacità max:",
    unitsInHotel: "Unità in hotel:",
    availableForDates: "Disponibile per le date scelte:",
    unavailableForDates:
      "Nessuna unità di questa tipologia è disponibile per le date selezionate.",
    coupleRuleTitle: "Condizione Camera Singola per 2 ospiti",
    coupleRuleDesc:
      "La Camera Singola ospita 1 persona oppure 2 persone SOLO se coppia sposata nello stesso letto.",
    coupleRuleCheckbox:
      "Confermo che i 2 ospiti sono una coppia sposata che condivide un unico letto",
    coupleRuleRequiredError:
      "Per 2 ospiti in Camera Singola è necessario confermare la condizione coppia sposata, altrimenti scegli una Camera Doppia.",
    coupleNoChildrenError:
      "La Camera Singola ospita al massimo 2 adulti (coppia sposata) senza bambini extra.",
    singleRoomCoupleTag: "1 Ospite (o coppia sposata in 1 letto)",
    exclusiveSingleUnitTag: "Solo 1 unità disponibile in hotel",
  },
  es: {
    roomCapacityBadge: "Capacidad máx.:",
    unitsInHotel: "Unidades en el hotel:",
    availableForDates: "Disponible para las fechas elegidas:",
    unavailableForDates:
      "No hay unidades disponibles de esta categoría en las fechas seleccionadas.",
    coupleRuleTitle: "Condición Habitación Individual para 2 huéspedes",
    coupleRuleDesc:
      "La Habitación Individual admite 1 persona o 2 personas ÚNICAMENTE si son matrimonio compartiendo una cama.",
    coupleRuleCheckbox:
      "Confirmo que los 2 huéspedes son matrimonio y comparten una cama",
    coupleRuleRequiredError:
      "Para 2 huéspedes en esta habitación debe confirmar que son pareja casada; de lo contrario, elija Habitación Doble.",
    coupleNoChildrenError:
      "La Habitación Individual admite un máximo de 2 adultos (matrimonio) sin niños adicionales.",
    singleRoomCoupleTag: "1 Huésped (o pareja casada en 1 cama)",
    exclusiveSingleUnitTag: "Solo 1 unidad disponible en el hotel",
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
  ru: {
    roomCapacityBadge: "Макс. вместимость:",
    unitsInHotel: "Номеров в отеле:",
    availableForDates: "Доступно на выбранные даты:",
    unavailableForDates: "Нет свободных номеров данного типа на выбранные даты.",
    coupleRuleTitle: "Условие для 2 гостей в одноместном номере",
    coupleRuleDesc:
      "Одноместный номер предназначен для 1 гостя или 2 гостей ТОЛЬКО если это супружеская пара на одной кровати.",
    coupleRuleCheckbox:
      "Я подтверждаю, что 2 гостя являются супружеской парой и проживают на одной кровати",
    coupleRuleRequiredError:
      "Для бронирования на двоих подтвердите статус супружеской пары или выберите двухместный номер.",
    coupleNoChildrenError:
      "Одноместный номер вмещает не более 2 взрослых (супруги) без детей.",
    singleRoomCoupleTag: "1 гость (или супружеская пара на 1 кровати)",
    exclusiveSingleUnitTag: "Только 1 номер данного типа в отеле",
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
  ja: {
    roomCapacityBadge: "最大定員:",
    unitsInHotel: "客室数:",
    availableForDates: "指定日の空室状況:",
    unavailableForDates: "指定の日程ではこの客室タイプの空きがありません。",
    coupleRuleTitle: "シングルルーム2名利用の条件",
    coupleRuleDesc:
      "シングルルームは1名様用、または1台のベッドを共有するご夫婦2名様のみご利用いただけます。",
    coupleRuleCheckbox: "2名の宿泊者が1台のベッドを共有するご夫婦であることを確認します",
    coupleRuleRequiredError:
      "2名様でのシングル予約はご夫婦の確認が必要です。それ以外の場合はダブルルームをお選びください。",
    coupleNoChildrenError: "シングルルームは大人2名（ご夫婦）が上限となります。",
    singleRoomCoupleTag: "1名様（またはご夫婦1ベッド）",
    exclusiveSingleUnitTag: "ホテル内1室限定",
  },
};
