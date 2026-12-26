import type { MerchantSubscriptionMessages } from "../fr/merchant-subscription";

export const merchantSubscription: MerchantSubscriptionMessages = {
  meta: {
    title: "الاشتراك",
  },
  header: {
    eyebrow: "الفريق والحساب",
    title: "الاشتراك",
    description:
      "ابدأ مجاناً دون حد زمني. انتقل إلى Pro عندما تكبر قائمة عملائك: عند 30 عميلاً يحين وقت فتح بقية المزايا.",
  },
  flash: {
    monthlyTitle: "مرحباً بك في Jaiza Pro — الخطة الشهرية.",
    monthlyBody: "تم فتح مساحتك: عملاء وأمناء صندوق بلا حدود.",
    annualTitle: "مرحباً بك في Jaiza Pro — الخطة السنوية.",
    annualBody: "تم فتح مساحتك لمدة 12 شهراً: عملاء وأمناء صندوق بلا حدود.",
    simulated: "دفع محاكى: لم تُطلب أي بطاقة بنكية ولم يُخصم أي مبلغ.",
    cancelingTitle: "تم تسجيل الإلغاء.",
    cancelingBody: (periodEnd: string) =>
      `يظل Jaiza Pro مفعّلاً حتى ${periodEnd}، ثم يعود حسابك تلقائياً إلى العرض المجاني. يُحتفظ بعملائك وأرصدتهم.`,
    resumedTitle: "تم التراجع عن الإلغاء.",
    resumedBody: (periodEnd: string) =>
      `يظل Jaiza Pro مفعّلاً دون انقطاع حتى ${periodEnd}.`,
    fallbackPeriodEnd: "نهاية الفترة",
  },
  overFree: {
    title: "العرض المجاني ممتلئ.",
    body: (clientCount: number, clientLimit: number, cashierLimit: number) =>
      `تُعلَّق البطاقات الجديدة بعد ${clientLimit} عميلاً (أو ${cashierLimit} من أمناء الصندوق). عملاؤك الحاليون البالغ عددهم ${clientCount} يحتفظون ببطاقاتهم وأرصدتهم: لا يُحذف شيء. انتقل إلى Pro لاستقبال المزيد.`,
  },
  current: {
    label: "خطتك اليوم",
    proMonthly: "Jaiza Pro · شهري",
    proAnnual: "Jaiza Pro · سنوي",
    free: "العرض المجاني",
    activeUntil: "مفعّل حتى",
    cancelingSuffix: "، ثم العودة إلى العرض المجاني.",
    priceAnnual: (annual: string, monthly: string) =>
      `${annual} سنوياً، أي ${monthly} شهرياً.`,
    priceMonthly: (monthly: string) => `${monthly} شهرياً.`,
    expired: (date: string) =>
      `انتهى اشتراك Pro الخاص بك في ${date}. يمكنك إعادة تفعيله في أي وقت.`,
    freeUsage: (
      clientCount: number,
      clientLimit: number,
      deviceCount: number,
      cashierLimit: number,
    ) =>
      `دون حد زمني. ${clientCount} عميل من أصل ${clientLimit} · ${deviceCount} أمين صندوق من أصل ${cashierLimit}.`,
    resumePending: "جارٍ الاستئناف…",
    resume: "استئناف اشتراكي",
  },
  usage: {
    clients: "عميل",
    cashiers: "أمين صندوق",
    viewClients: "عرض عملائي",
  },
  features: {
    free: [
      "حتى 30 عميلاً",
      "حتى 3 من أمناء الصندوق",
      "بطاقة ولاء على هواتف العملاء",
      "وضع الأختام أو النقاط، ومكافآت بلا حدود",
      "رمز QR وملصق للطباعة وتصدير CSV",
      "هوية البطاقة (اللون، الشعار، العبارة)",
    ],
    pro: [
      "عملاء بلا حدود — دون توقف عند العميل الحادي والثلاثين",
      "أمناء صندوق بلا حدود لكل الفريق",
      "جميع مزايا العرض المجاني",
      "تصدير CSV كامل لقائمة عملائك",
      "نفس البطاقة ونفس الهوية، مع توقيع Jaiza",
    ],
  },
  plans: {
    free: {
      eyebrow: "للبدء",
      name: "مجاني",
      per: "/ دائماً",
      description:
        "البرنامج الكامل لنشاط تجاري في بدايته. دون بطاقة بنكية ودون تاريخ انتهاء.",
      willReturn: "ستعود إليه في نهاية الفترة.",
      cancelHint: "ألغِ Pro للعودة إلى العرض المجاني في نهاية الفترة.",
    },
    monthly: {
      eyebrow: "للنمو",
      name: "Pro · شهري",
      per: "/ شهر",
      description: "دون التزام. انتقل إلى Pro يوم تستقبل عميلك الحادي والثلاثين.",
      activate: "تفعيل Pro الشهري",
      switchTo: "الانتقال إلى الشهري",
    },
    annual: {
      badge: "شهران مجاناً",
      eyebrow: "الأكثر اختياراً",
      name: "Pro · سنوي",
      per: "/ سنة",
      equivalent: (monthly: string) =>
        `أي ${monthly} شهرياً، تُدفع مرة واحدة. اختيار التجار الراسخين.`,
      activate: "تفعيل Pro السنوي",
      switchTo: "الانتقال إلى السنوي",
    },
  },
  actions: {
    currentPlan: "خطتك الحالية",
    activating: "جارٍ التفعيل…",
  },
  demo: {
    title: "كيف يعمل ذلك في هذا العرض التجريبي",
    introBefore: "Jaiza مشروع ضمن ملف أعمال: الدفع",
    introStrong: "محاكى",
    introAfter:
      ". لا تُطلب أي بطاقة بنكية، ولا يُستدعى أي مزود دفع، ولا يُخصم أي مبلغ. الضغط على «تفعيل» يسجّل فقط اشتراكاً مفعّلاً في قاعدة البيانات التجريبية، بأجل 30 يوماً (شهري) أو 365 يوماً (سنوي).",
    production:
      "في الإنتاج، كانت هذه الأزرار نفسها ستفتح جلسة دفع آمنة (Stripe أو ما يعادلها)، ولن يُفعَّل الاشتراك إلا بعد تأكيد الدفع.",
    noCommitmentTitle: "دون التزام",
    noCommitmentBody: "ألغِ بنقرة واحدة، ويستمر الوصول حتى نهاية الفترة.",
    dataTitle: "بياناتك تبقى",
    dataBody: "العودة إلى العرض المجاني لا تحذف العملاء ولا الأرصدة.",
  },
  footerNote:
    "لا عمولة على مبيعاتك، ولا رسوم تركيب، ولا التزام بالمدة. الأسعار بالدرهم المغربي (MAD)، دون احتساب أي ضرائب.",
  cancel: {
    confirm:
      "إلغاء Jaiza Pro؟ تحتفظ بالوصول حتى نهاية الفترة المدفوعة، ثم يعود الحساب إلى العرض المجاني (30 عميلاً).",
    pending: "جارٍ الإلغاء…",
    action: "الإلغاء في نهاية الفترة",
  },
};
