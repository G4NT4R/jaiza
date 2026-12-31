import type { MerchantDashboardMessages } from "../fr/merchant-dashboard";

const visitsWord = (count: number) =>
  count === 1 ? "زيارة" : count === 2 ? "زيارتان" : count >= 3 && count <= 10 ? "زيارات" : "زيارة";

export const merchantDashboard: MerchantDashboardMessages = {
  meta: {
    title: "لوحة التحكم",
  },
  visitsChart: {
    title: "الزيارات المسجلة خلال 14 يوماً",
    visits: (count) => visitsWord(count),
    peak: (count) => `الذروة: ${count}`,
    ariaLabel: (total) => `${total} زيارة خلال آخر 14 يوماً`,
    barTitle: (label, count) => `${label}: ${count} ${visitsWord(count)}`,
    today: "اليوم",
    description:
      "كل عمود يمثل الزيارات المحتسبة (طوابع أو نقاط مضافة) في يوم معين، حسب المنطقة الزمنية للمتجر.",
  },
  header: {
    stampsDescription:
      "إليك ما يجري عند المنضدة: من يعود، وكم عدد الزيارات، ومن استحق مكافأته.",
    pointsDescription:
      "إليك ما يجري عند المنضدة: من يعود، وكم عدد النقاط المتراكمة، ومن استحق مكافأته.",
    showQr: "عرض رمز QR",
    scanCard: "مسح بطاقة",
  },
  welcome: {
    title: "برنامجك متاح الآن.",
    body: "اطبع ملصق رمز QR الخاص بك وضعه عند المنضدة لاستقبال أول عملائك.",
    openPoster: "فتح الملصق",
  },
  kpis: {
    clients: {
      label: "العملاء المسجلون",
      sub: (count) => `+${count} خلال آخر 30 يوماً`,
    },
    visits: {
      label: "الزيارات · 30 يوماً",
      sub: (rewards) => `المكافآت الممنوحة خلال الفترة: ${rewards}`,
    },
    returnRate: {
      label: "نسبة العودة",
      sub: (clients) => `العملاء الذين عادوا مرتين على الأقل: ${clients}`,
    },
    ready: {
      label: "مكافآت جاهزة",
      subWithReward: (cost, unit) => `عملاء لديهم ${cost} ${unit} أو أكثر`,
      subWithoutReward: "أضف مكافأة لتفعيلها",
    },
  },
  readyClients: {
    eyebrow: "عند المنضدة",
    title: "جاهزون للمكافأة",
    emptyWithReward: (cost, unit) =>
      `لم يصل أحد بعد إلى ${cost} ${unit}. بمجرد بلوغه، يظهر العميل هنا.`,
    emptyWithoutReward: "أضف مكافأة ليكون لدى عملائك مستوى يستهدفونه.",
    seeAll: (count) => `عرض ${count} من العملاء الجاهزين`,
  },
  plan: {
    proBadge: "Jaiza Pro",
    proTitle: "عملاء غير محدودين، شكراً لك!",
    proBody: "اشتراكك نشط. أدر الخطة أو الفاتورة التجريبية من مساحة الاشتراك.",
    manageSubscription: "إدارة اشتراكي",
    freeBadge: "العرض المجاني",
    freeUsage: (used, limit) => `${used} / ${limit} عميل`,
    limitReached:
      "تم بلوغ حد 30 عميلاً: البطاقات الجديدة موقوفة حتى الانتقال إلى Pro.",
    remaining: (count) =>
      count === 1
        ? "تبقى بطاقة واحدة قبل حد العرض المجاني."
        : count === 2
          ? "تبقى بطاقتان قبل حد العرض المجاني."
          : count >= 3 && count <= 10
            ? `تبقى ${count} بطاقات قبل حد العرض المجاني.`
            : `تبقى ${count} بطاقة قبل حد العرض المجاني.`,
    upgrade: "اكتشاف Jaiza Pro",
  },
  recent: {
    eyebrow: "السجل",
    title: "آخر العمليات",
    allClients: "جميع العملاء",
    emptyTitle: "لا توجد عمليات بعد.",
    emptyBody: "امسح بطاقة عميل أو أدخل رمزه لتسجيل أول زيارة.",
    openScanner: "فتح الماسح",
    noteCredit: "زيارة",
    noteRedeem: "مكافأة",
    noteAdjust: "تعديل",
    labelCredit: "زيارة محتسبة",
    labelRedeem: "مكافأة ممنوحة",
    labelAdjust: "تعديل يدوي",
    balance: (value) => `الرصيد ${value}`,
  },
  referral: {
    eyebrow: "الإحالة",
    title: "الأصدقاء المدعوون ومكافآت الإحالة",
    disabled: "الإحالة غير مفعّلة",
    configure: "إعداد الإحالة",
    signupsLabel: "الأصدقاء المسجلون",
    cameLabel: "الأصدقاء الذين حضروا",
    conversion: (rate) => `نسبة التحويل ${rate}%`,
    visitsLabel: "الزيارات الناتجة",
    bonusesLabel: "المكافآت الموزعة",
    total: (count) =>
      count === 0
        ? "0 صديق مسجل"
        : count === 1
          ? "صديق واحد مسجل"
          : count === 2
            ? "صديقان مسجلان"
            : count >= 3 && count <= 10
              ? `${count} أصدقاء مسجلون`
              : `${count} صديقاً مسجلاً`,
    pending: (count) => (count > 0 ? `${count} في انتظار أول زيارة` : "لا أحد في الانتظار"),
    bonuses: (referrer, referrerUnit, referee, refereeUnit) =>
      `المكافآت الموزعة: +${referrer} ${referrerUnit} للمُحيلين، +${referee} ${refereeUnit} للمُحالين`,
    empty:
      "لا توجد إحالات بعد. فعّل الخيار من قواعد البرنامج ليتشارك عملاؤك روابطهم.",
    journalTitle: "سجل مكافآت الإحالة",
    row: (referrerCode, refereeCode, referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
      const parts: string[] = [];
      if (referrerBonus > 0) parts.push(`+${referrerBonus} ${referrerUnit} للمُحيل`);
      if (refereeBonus > 0) parts.push(`+${refereeBonus} ${refereeUnit} للمُحال`);
      return `${referrerCode} دعا ${refereeCode}${parts.length > 0 ? `: ${parts.join("، ")}` : ""}`;
    },
    rowPending: (referrerCode, refereeCode) =>
      `${referrerCode} دعا ${refereeCode} · في انتظار أول زيارة`,
  },
  quickLinks: {
    rewardsTitle: "المكافآت",
    rewardsBody: (count) =>
      count === 1
        ? "مستوى واحد نشط — عدّل التكاليف أو أضف مستوى جديداً."
        : count === 2
          ? "مستويان نشطان — عدّل التكاليف أو أضف مستوى جديداً."
          : count >= 3 && count <= 10
            ? `${count} مستويات نشطة — عدّل التكاليف أو أضف مستوى جديداً.`
            : `${count} مستوى نشط — عدّل التكاليف أو أضف مستوى جديداً.`,
    brandingTitle: "هوية البطاقة",
    brandingBody: "اللون، الشعار، عبارة الترحيب: شاهد بطاقة عملائك تتغير مباشرة.",
    cashiersTitle: "أمناء الصندوق",
    cashiersBody: "امنح المنضدة وصولاً محدوداً إلى الماسح، يمكن إلغاؤه في أي وقت.",
  },
};
