import type { MerchantCashiersMessages } from "../fr/merchant-cashiers";

export const merchantCashiers: MerchantCashiersMessages = {
  meta: {
    title: "أمناء الصندوق",
  },
  header: {
    eyebrow: "الفريق والحساب",
    title: "أمناء الصندوق",
    description:
      "امنح الصندوق وصولاً محدوداً إلى الماسح الضوئي. يُفعَّل كل جهاز برابط يُستخدم مرة واحدة، ويمكن إلغاؤه بنقرة واحدة.",
  },
  flash: {
    revoked: "تم إلغاء الجهاز. انقطع وصوله فوراً، ولم تتغير أرصدة عملائك.",
  },
  status: {
    active: "نشط",
    pending: "قيد الانتظار",
    revoked: "ملغى",
  },
  errors: {
    createFallback: "تم إنشاء أمين الصندوق.",
    createFailed: "تعذّر إنشاء أمين الصندوق.",
    createNetwork: "تعذّر إنشاء أمين الصندوق. تحقق من اتصالك وحاول مرة أخرى.",
    regenerateFallback: "تم إنشاء رابط جديد.",
    regenerateFailed: "تعذّرت إعادة إنشاء الرابط.",
    regenerateNetwork: "تعذّرت إعادة إنشاء الرابط. تحقق من اتصالك وحاول مرة أخرى.",
  },
  claim: {
    eyebrow: "رابط يُستخدم مرة واحدة",
    heading: (deviceName: string) => `فعّل «${deviceName}» الآن`,
    description:
      "افتح هذا الرابط على هاتف أو جهاز لوحي في الصندوق. الرابط صالح لمدة 15 دقيقة ويظهر مرة واحدة فقط — انسخه فوراً.",
    hide: "إخفاء",
    copied: "تم النسخ!",
    copy: "نسخ الرابط",
    open: "فتح",
  },
  create: {
    title: "إضافة أمين صندوق",
    devicesOnPlan: (count: number, limit: string | number) => {
      const noun =
        count === 1
          ? "جهاز واحد"
          : count === 2
            ? "جهازان"
            : count >= 3 && count <= 10
              ? `${count} أجهزة`
              : `${count} جهاز`;
      return `${noun} من أصل ${limit}`;
    },
    description:
      "أمين الصندوق هو هاتف أو جهاز لوحي مخصص للصندوق. لا يرى الإحصائيات ولا قائمة العملاء ولا الإعدادات: الماسح الضوئي فقط.",
    capTitle: "تم بلوغ حد العرض المجاني.",
    capBody: (limit: number) => `${limit} أجهزة نشطة كحد أقصى. ألغِ أحدها أو`,
    capCta: "انتقل إلى Jaiza Pro",
    nameLabel: "اسم الجهاز",
    namePlaceholder: "مثال: الصندوق 1، هاتف الكاشير…",
    nameHint: "ستتعرف عليه في سجل العمليات.",
    creating: "جارٍ الإنشاء…",
    submit: "إنشاء رابط الوصول",
  },
  empty: {
    title: "لا يوجد أمناء صندوق بعد.",
    description:
      "أنشئ أول جهاز، وافتح رابطه على هاتف الصندوق، وسيتمكن فريقك من مسح البطاقات دون الوصول إلى بقية جايزة.",
  },
  row: {
    lastActivity: (relative: string) => `آخر نشاط ${relative} · `,
    neverUsed: "لم يُستخدم بعد · ",
    activatedOn: (date: string) => `فُعّل في ${date}`,
    claimValidUntil: (date: string) => `الرابط صالح حتى ${date}`,
    claimExpired: "انتهت صلاحية الرابط — أعد إنشاء رابط جديد.",
    revokedMeta: (date: string) => `ملغى · أُنشئ في ${date}`,
    newLink: "رابط جديد",
    regenerateLink: "إعادة إنشاء الرابط",
    revokeConfirm: (deviceName: string) =>
      `إلغاء «${deviceName}»؟ سيفقد الجهاز الوصول فوراً وسيحتاج إلى رابط جديد لإعادة الاتصال.`,
    revoke: "إلغاء",
  },
  notes: {
    onlyCan: {
      intro: "لا يستطيع أمين الصندوق سوى ",
      search: "البحث عن بطاقة",
      sep: "، ",
      add: "إضافة زيارة",
      and: " و",
      redeem: "منح مكافأة",
      outro: ". لا يرى الإعدادات ولا الإحصائيات.",
    },
    signedByCashier:
      "العمليات التي يسجلها تظهر بتوقيع «أمين الصندوق» في سجل العميل، لتعرف دائماً مصدر كل حركة.",
    revokeAdvice:
      "عند الشك (استقالة، هاتف مفقود)، ألغِ الجهاز: ينقطع وصوله فوراً دون المساس بأرصدة عملائك.",
    freePlan: (limit: number) =>
      `العرض المجاني: ${limit} أجهزة نشطة. الأجهزة الملغاة لا تُحتسب ضمن الحد.`,
  },
};
