import type { MerchantAutomationsMessages } from "../fr/merchant-automations";

export const merchantAutomations: MerchantAutomationsMessages = {
  meta: {
    title: "الأتمتة",
  },
  header: {
    eyebrow: "البرنامج",
    title: "الأتمتة",
    description:
      "أعد التواصل مع عملائك في الوقت المناسب: الخمول، مكافأة جاهزة، عيد الميلاد أو أفضل العملاء. القنوات محاكاة في النسخة التجريبية.",
  },
  pro: {
    badge: "عرض Pro",
    lockedTitle: "الأتمتة متاحة ضمن Jaiza Pro.",
    lockedBody:
      "يتم تنبيه عملائك دون أن تفكر في ذلك: إعادة تنشيط الرواد، مكافأة جاهزة، عيد ميلاد. فعّل Pro لإنشاء قواعدك وتنفيذها.",
    upgrade: "اكتشف Jaiza Pro",
    previewNote: "معاينة — الإنشاء والإرسال متاحان مع Jaiza Pro.",
    lockedAction: "مخصص لـ Pro",
    feature1:
      "شرائح جاهزة: غير نشط منذ 21 / 30 / 45 يوماً، قريب من مكافأة، عيد الميلاد، أفضل العملاء",
    feature2: "رسالة مخصصة بمتغيرات ومعاينة مباشرة",
    feature3: "صندوق وارد بطاقة الويب، البريد الإلكتروني وواتساب (محاكاة)",
    feature4: "حد أقصى من رسالة إلى رسالتين شهرياً، ساعات هادئة ومنع التكرار",
  },
  stats: {
    sent: "الرسائل المرسلة",
    opened: "الرسائل المفتوحة",
    redeemed: "المكافآت المسلّمة",
    sentHint: "إرسالات محاكاة مسجلة في السجل.",
    openedHint: "فُتحت من صندوق وارد بطاقة الويب.",
    redeemedHint: "مُعلّمة كمسلّمة في سجل الإرسال.",
  },
  soon: {
    eyebrow: "قريباً",
    title: "القرب والتحديد الجغرافي",
    body: "تنبيه العميل عند مروره قرب المحل يتطلب تطبيقاً أصلياً للهاتف أو بطاقة Wallet مع الموقع الجغرافي (حسابات مطورين مدفوعة، خارج نطاق الويب الحالي). لا تُخزّن جايزة أي بيانات موقع.",
    badge: "عرض Pro · قريباً",
  },
  builder: {
    eyebrow: "منشئ القواعد",
    newTitle: "قاعدة جديدة",
    editTitle: "تعديل القاعدة",
    nameLabel: "اسم القاعدة",
    namePlaceholder: "إعادة تنشيط الرواد",
    triggerLabel: "المشغّل",
    delayLabel: "التأخير",
    channelLabel: "القناة",
    messageLabel: "الرسالة",
    messagePlaceholder: "مرحباً {{prénom}}، ينقصك طابع واحد فقط للحصول على مكافأتك!",
    messageHint: "استخدم المتغيرات أدناه لتخصيص كل رسالة.",
    variablesLabel: "المتغيرات المتاحة",
    variablesHint: "انقر للإدراج في الرسالة.",
    previewLabel: "معاينة",
    previewNote: "معاينة باستخدام مثال لعميل.",
    previewEmpty: "ستظهر رسالتك هنا.",
    audienceLabel: "الجمهور القابل للوصول",
    audienceCount: (count: number) => {
      if (count === 0) return "لا عملاء قابلون للوصول";
      if (count === 1) return "عميل واحد قابل للوصول";
      if (count === 2) return "عميلان قابلان للوصول";
      if (count <= 10) return `${count} عملاء قابلون للوصول`;
      return `${count} عميلاً قابلاً للوصول`;
    },
    audienceHint: "عملاء الشريحة الذين يقبلون هذه القناة، محدّثون مباشرة.",
    capLabel: "حد التكرار",
    capOption: (cap: number) =>
      cap === 1 ? "رسالة واحدة شهرياً لكل عميل" : `${cap} رسالتان شهرياً لكل عميل`,
    quietLabel: "الساعات الهادئة",
    quietHint: "لا إرسال بين هاتين الساعتين بتوقيت المحل. اجعل الساعتين متساويتين للتعطيل.",
    quietStart: "البداية",
    quietEnd: "النهاية",
    activeLabel: "القاعدة نشطة",
    activeDescription: "يمكن تنفيذها الآن.",
    pausedDescription: "القاعدة متوقفة ولا تُنفّذ.",
    saveNew: "حفظ القاعدة",
    saveEdit: "تحديث القاعدة",
    saving: "جارٍ الحفظ…",
    cancel: "إلغاء",
    closeLabel: "إغلاق",
  },
  triggers: {
    inactive: {
      label: "عميل غير نشط",
      description: "لا زيارة منذ المدة المختارة (21 أو 30 أو 45 يوماً).",
    },
    near_reward: {
      label: "قريب من مكافأة",
      description: "ينقصه طابع أو نقطة واحدة فقط للحصول على مكافأة.",
    },
    reward_ready: {
      label: "مكافأة جاهزة",
      description: "الرصيد يكفي لمكافأة واحدة على الأقل.",
    },
    reward_expiring: {
      label: "مكافأة في الانتظار",
      description: "مكافأة جاهزة منذ 14 يوماً على الأقل.",
    },
    birthday: {
      label: "عيد الميلاد",
      description: "في يوم عيد ميلاد العميل.",
    },
    top_clients: {
      label: "أفضل العملاء",
      description: "أكثر 5 عملاء وفاءً.",
    },
  },
  delays: {
    inactiveDays: (days: number) => `${days} يوماً دون زيارة`,
    immediate: "فوراً",
    afterDays: (days: number) =>
      days === 1 ? "بعد يوم واحد" : days === 2 ? "بعد يومين" : `بعد ${days} أيام`,
    none: "بدون تأخير",
  },
  channels: {
    web: "صندوق وارد بطاقة الويب",
    email: "البريد الإلكتروني (محاكاة)",
    whatsapp: "واتساب (رابط wa.me)",
  },
  variables: {
    firstName: "الاسم الأول",
    remaining: "الطوابع المتبقية",
    reward: "المكافأة",
    balance: "الرصيد",
    merchant: "المحل",
    fallbackName: "عزيزي العميل",
  },
  rules: {
    eyebrow: "قواعدك",
    title: "قواعد الأتمتة",
    empty: "لا توجد قواعد بعد. أنشئ أول رسالة متابعة.",
    active: "نشطة",
    paused: "متوقفة",
    run: "تنفيذ",
    running: "جارٍ الإرسال…",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    edit: "تعديل",
    delete: "حذف",
    deleteConfirm: "حذف هذه القاعدة وسجل إرسالاتها؟",
    channelLabel: "القناة",
    delayLabel: "التأخير",
    capSummary: (cap: number) => `الحد ${cap}/شهر`,
    quietSummary: (start: string, end: string) => `ساعات هادئة ${start}–${end}`,
    quietOff: "الساعات الهادئة معطلة",
    lastRun: (date: string) => `آخر إرسال: ${date}`,
    neverRun: "لم تُنفّذ بعد",
  },
  journal: {
    eyebrow: "سجل الإرسال",
    title: "سجل الإرسال",
    empty: "لا توجد إرسالات بعد. نفّذ قاعدة لملء السجل.",
    date: "التاريخ",
    client: "العميل",
    rule: "القاعدة",
    channel: "القناة",
    message: "الرسالة",
    status: "الحالة",
    actions: "إجراءات",
    opened: "مفتوحة",
    notOpened: "غير مفتوحة",
    redeemed: "تم تسليم المكافأة",
    markRedeemed: "تعليم كمُسلّمة",
    undoRedeemed: "إلغاء التسليم",
    whatsappLink: "فتح واتساب",
    openedAt: (date: string) => `فُتحت في ${date}`,
  },
};
