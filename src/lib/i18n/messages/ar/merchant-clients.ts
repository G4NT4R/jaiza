import type { MerchantClientsMessages } from "../fr/merchant-clients";

const totalClientsText = (count: number) =>
  count === 0
    ? "0 عميل"
    : count === 1
      ? "عميل واحد"
      : count === 2
        ? "عميلان"
        : count >= 3 && count <= 10
          ? `${count} عملاء`
          : `${count} عميلاً`;

const readyCountText = (count: number) =>
  count === 0
    ? "0 جاهز للمكافأة"
    : count === 1
      ? "جاهز واحد للمكافأة"
      : count === 2
        ? "جاهزان للمكافأة"
        : count >= 3 && count <= 10
          ? `${count} جاهزون للمكافأة`
          : `${count} جاهزاً للمكافأة`;

const remainingSeatsText = (count: number) =>
  count === 0
    ? "0 مكان متبقٍ"
    : count === 1
      ? "مكان واحد متبقٍ"
      : count === 2
        ? "مكانان متبقيان"
        : count >= 3 && count <= 10
          ? `${count} أماكن متبقية`
          : `${count} مكاناً متبقياً`;

const searchResultsBeforeText = (count: number) =>
  count === 1
    ? "نتيجة واحدة لـ « "
    : count === 2
      ? "نتيجتان لـ « "
      : count >= 3 && count <= 10
        ? `${count} نتائج لـ « `
        : `${count} نتيجة لـ « `;

const visitsCountText = (count: number) =>
  count === 1
    ? "زيارة واحدة"
    : count === 2
      ? "زيارتان"
      : count >= 3 && count <= 10
        ? `${count} زيارات`
        : `${count} زيارة`;

const operationsCountText = (count: number) =>
  count === 0
    ? "0 عملية"
    : count === 1
      ? "عملية واحدة"
      : count === 2
        ? "عمليتان"
        : count >= 3 && count <= 10
          ? `${count} عمليات`
          : `${count} عملية`;

export const merchantClients: MerchantClientsMessages = {
  meta: {
    listTitle: "العملاء",
    detailTitle: (code) => `عميل ${code}`,
  },
  list: {
    eyebrow: "ملف عملائك",
    title: "العملاء",
    description:
      "لكل بطاقة رمز فريد. تابع الأرصدة، واعرف من جاهز لمكافأة، وافتح البطاقة للتفاصيل.",
    exportCsv: "تصدير بصيغة CSV",
    searchLabel: "البحث عن رمز عميل",
    searchPlaceholder: "ابحث عن رمز (مثال: 7K2M9Q)",
    searchButton: "بحث",
    clearSearch: "مسح البحث",
    totalClients: (count) => totalClientsText(count),
    readyCount: (count) => readyCountText(count),
    remainingSeats: (count) => remainingSeatsText(count),
    searchResultsBefore: (count) => searchResultsBeforeText(count),
    searchResultsAfter: " »",
    emptySearchTitle: "لا توجد بطاقة مطابقة.",
    emptyTitle: "لا يوجد عملاء مسجلون بعد.",
    emptySearchBody: "تحقق من الرمز أو جرّب آخر 6 أحرف. الرموز لا تحتوي على 0 أو 1 أو L أو O.",
    emptyBody: "اعرض رمز QR عند المنضدة: كل عميل يمسحه يظهر هنا فور إنشاء بطاقته.",
    seeAllClients: "عرض جميع العملاء",
    showQr: "عرض رمز QR الخاص بي",
    table: {
      card: "البطاقة",
      balance: "الرصيد",
      visits: "الزيارات",
      lastVisit: "آخر زيارة",
      status: "الحالة",
    },
    visitsCount: (count) => visitsCountText(count),
    rewardReadyShort: "المكافأة جاهزة",
    remainingShort: (count) => `يتبقى ${count}`,
    lastVisitNever: "لم يزر بعد",
    statusReady: "جاهز للمكافأة",
    statusRemaining: (remaining, unit) => `يتبقى ${remaining} ${unit}`,
    statusNew: "جديد",
    privacyNote:
      "سرية بالتصميم: لا تُعرض رسائل العملاء الإلكترونية ولا بيانات التواصل في هذه المساحة، ولا تُدرج في تصدير CSV. يحتوي التصدير فقط على الرمز والرصيد وعدد الزيارات والتواريخ.",
  },
  detail: {
    backToClients: "جميع العملاء",
    eyebrow: "بطاقة العميل",
    cardTitle: (code) => `البطاقة ${code}`,
    joinedOn: (date) => `سُجّل في ${date}`,
    lastVisitRelative: (relative) => `آخر زيارة ${relative}`,
    noVisitYet: "لا توجد زيارة مسجلة بعد",
    scanCard: "مسح بطاقة",
    cardViewEyebrow: "عرض العميل",
    infoTitle: "معلومات البطاقة",
    codeLabel: "رمز العميل",
    balanceLabel: "الرصيد الحالي",
    visitsLabel: "الزيارات المحتسبة",
    rewardsGivenLabel: "المكافآت الممنوحة",
    joinedLabel: "تاريخ التسجيل",
    lastVisitLabel: "آخر زيارة",
    tierLabel: "مستوى الولاء",
    birthdayLabel: "عيد الميلاد",
    birthdayNone: "غير مسجّل",
    tierNext: (tierName, remaining) => {
      const visits =
        remaining === 1
          ? "زيارة واحدة"
          : remaining === 2
            ? "زيارتان"
            : remaining >= 3 && remaining <= 10
              ? `${remaining} زيارات`
              : `${remaining} زيارة`;
      return `بقي ${visits} للوصول إلى ${tierName}`;
    },
    tierTop: "أعلى مستوى تم بلوغه",
    never: "لم يزر بعد",
    rewardReadyLabel: "المكافأة جاهزة:",
    rewardReadyBody: (title, cost, unit) =>
      `«${title}» (${cost} ${unit}). يمكن للعميل استلامها عند المنضدة.`,
    stillNeededPrefix: "يتبقى",
    stillNeededSuffix: (unit, title, cost, costUnit) =>
      `${unit} للحصول على «${title}» (${cost} ${costUnit}).`,
    noActiveReward: "لا توجد مكافأة نشطة: أضف واحدة ليكون لدى هذا العميل هدف يحققه.",
    privacyNote:
      "لا تُعرض أي بيانات تواصل هنا. إذا قدّم العميل بريداً إلكترونياً، يُحفظ مشفراً فقط للعثور على بطاقته.",
    adjustTitle: "تصحيح الرصيد",
    adjustBody:
      "نسيان أو خطأ في الإدخال أو لفتة تجارية؟ صحّح الرصيد مع تبريره. لا يمكن أن يصبح الرصيد سالباً أبداً.",
    historyEyebrow: "السجل",
    historyTitle: "مسار البطاقة",
    operationsCount: (count) => operationsCountText(count),
    historyEmptyTitle: "لا توجد زيارات بعد.",
    historyEmptyBody: "امسح بطاقة العميل لتسجيل أول زيارة.",
    txCredit: "زيارة محتسبة",
    txRedeem: "مكافأة ممنوحة",
    txAdjust: "تعديل",
    actorCashier: "أمين الصندوق",
    actorOwner: "المسؤول",
    balanceAfter: (value) => `الرصيد ${value}`,
    referral: {
      title: "الإحالة",
      eyebrow: "الأصدقاء المدعوون والمُحيل",
      filleulsLabel: "الأصدقاء الذين حضروا",
      pendingLabel: "في انتظار أول زيارة",
      bonusLabel: "مكافآت الإحالة الممنوحة",
      referrerLabel: "المُحيل",
      referrerNone: "لا يوجد مُحيل",
      referrerBonus: (bonus, unit) => `+${bonus} ${unit} عند أول زيارة`,
      referrerPending: "في انتظار أول زيارة له",
      empty: "لا يوجد أصدقاء مدعوون بعد.",
      emptyHint: "شارك رابط هذا العميل من بطاقته لتحصل له على أصدقاء مدعوين.",
      filleulDate: (date) => `مسجّل في ${date}`,
      filleulValidated: (date) => `أول زيارة في ${date}`,
      bonusRow: (bonus, unit) => `+${bonus} ${unit} للمُحيل`,
      pendingRow: "تُمنح المكافأة عند أول زيارة له",
      pendingBadge: "في الانتظار",
    },
  },
  adjust: {
    correctionType: "نوع التصحيح",
    add: "إضافة",
    remove: "خصم",
    quantity: "الكمية",
    reasonLabel: "السبب",
    reasonHint: "(إلزامي، يظهر في السجل)",
    reasonPlaceholder: "مثال: زيارة منسية يوم 12، لفتة تجارية…",
    balanceAfterCorrection: "الرصيد بعد التصحيح",
    insufficientBalance: "الرصيد غير كافٍ",
    pending: "جارٍ الحفظ…",
    submit: "حفظ التعديل",
    hintBefore: "لاحتساب زيارة عادية، يُفضّل استخدام ",
    hintLink: "الماسح",
    hintAfter:
      ": التعديل مخصص لتصحيح خطأ أو منح لفتة تجارية. كل تصحيح يُسجّل بتوقيته ويُحفظ في السجل.",
  },
};
