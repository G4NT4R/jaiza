import type { MerchantAnalyticsMessages } from "../fr/merchant-analytics";

export const merchantAnalytics: MerchantAnalyticsMessages = {
  meta: {
    title: "التحليلات",
  },
  header: {
    eyebrow: "المتابعة",
    title: "التحليلات",
    description:
      "تابع الزيارات والاحتفاظ بالعملاء والمكافآت المستردة، ثم صدّر أرقامك أو حمّل التقرير الشهري.",
    exportCsv: "تصدير CSV",
  },
  range: {
    label: "الفترة المحللة",
    days: (days: number) => `${days} يوماً`,
    ariaLabel: (days: number) => `عرض آخر ${days} يوماً`,
  },
  kpis: {
    visits: {
      label: "الزيارات",
      sub: (count: number, unit: string) => `${count} ${unit} مضافة خلال الفترة`,
    },
    activeClients: {
      label: "العملاء النشطون",
      sub: (active: number, total: number) => `${active} من أصل ${total} عميل مسجل`,
    },
    retention: {
      label: "الاحتفاظ بالعملاء",
      sub: (retained: number, total: number) =>
        `${retained} من أصل ${total} عادوا مرتين على الأقل`,
    },
    redemption: {
      label: "معدل استرداد المكافآت",
      sub: (redeemers: number, active: number, rewards: number) =>
        `${rewards} مكافأة مستردة · ${redeemers} عميل من أصل ${active} نشط`,
    },
  },
  daily: {
    eyebrow: "الحضور",
    title: "الزيارات حسب اليوم",
    visits: (count: number) => (count === 1 ? "زيارة" : "زيارات"),
    peak: (count: number) => `الذروة: ${count}`,
    ariaLabel: (total: number, days: number) => `${total} زيارة خلال آخر ${days} يوماً`,
    barTitle: (date: string, count: number) => `${date}: ${count} زيارة`,
    description:
      "كل عمود يمثل الزيارات المحتسبة (طوابع أو نقاط مضافة) في يوم معين، حسب المنطقة الزمنية للمتجر.",
  },
  hourly: {
    eyebrow: "الإيقاع",
    title: "الزيارات حسب الساعة",
    peak: (range: string, count: number) => `الذروة عند ${range}: ${count}`,
    ariaLabel: (total: number) => `${total} زيارة موزعة حسب الساعة`,
    barTitle: (hour: string, count: number) => `${hour}: ${count} زيارة`,
    description: "توزيع الزيارات المحتسبة حسب الساعة المحلية للمتجر خلال الفترة.",
    noPeak: "لا توجد زيارات خلال الفترة.",
  },
  retention: {
    eyebrow: "الولاء",
    title: "الاحتفاظ حسب الدفعة",
    description: "نسبة العملاء المسجلين في كل شهر الذين عادوا مرتين على الأقل.",
    row: (label: string, retained: number, joined: number, rate: number) =>
      `${label}: ${retained} من ${joined} عميلاً عادوا (${rate} %)`,
    value: (retained: number, joined: number) => `${retained}/${joined}`,
    percent: (rate: number) => `${rate} %`,
    empty: "لا تسجيلات خلال الأشهر الستة الأخيرة.",
  },
  top: {
    eyebrow: "أفضل العملاء",
    title: "أفضل العملاء خلال الفترة",
    description: "مرتبون حسب عدد الزيارات في الفترة المحددة.",
    rank: "الترتيب",
    card: "البطاقة",
    visitsPeriod: "زيارات الفترة",
    visitsTotal: "إجمالي الزيارات",
    balance: "الرصيد",
    lastVisit: "آخر زيارة",
    emptyTitle: "لا توجد زيارات خلال الفترة.",
    emptyBody: "بمجرد احتساب زيارة، يظهر أفضل العملاء هنا.",
    seeCard: (code: string) => `عرض بطاقة ${code}`,
  },
  report: {
    eyebrow: "التقرير الشهري",
    title: "شهرك في ملف PDF",
    description:
      "ملخص جاهز للطباعة: المؤشرات الأساسية، الزيارات حسب اليوم والساعة، وأفضل العملاء في الشهر المختار.",
    monthLabel: "شهر التقرير",
    download: "تحميل PDF",
    hint: "يُنشأ التقرير عند الطلب دون إرسال البيانات إلى أي طرف ثالث.",
  },
};
