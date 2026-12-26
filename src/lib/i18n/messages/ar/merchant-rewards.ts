import type { MerchantRewardsMessages } from "../fr/merchant-rewards";

export const merchantRewards: MerchantRewardsMessages = {
  meta: {
    title: "المكافآت",
  },
  eyebrow: "البرنامج",
  title: "المكافآت",
  description: (unit) =>
    `المستويات التي يمكن لعملائك بلوغها عبر ${unit}. أضف أو عدّل أو أوقف مؤقتاً: بطاقة عملائك تتحدث فوراً.`,
  summary: (active, total) =>
    `${
      active === 1
        ? "مكافأة نشطة واحدة"
        : active === 2
          ? "مكافأتان نشطتان"
          : active >= 3 && active <= 10
            ? `${active} مكافآت نشطة`
            : `${active} مكافأة نشطة`
    } من أصل ${total}. تُطبَّق التغييرات على البطاقات فوراً.`,
  add: "إضافة مكافأة",
  addFirst: "إضافة أول مكافأة",
  empty: {
    title: "لا توجد مكافآت حتى الآن.",
    description:
      "بطاقة ولاء بلا مكافآت كدفتر بلا وعد. أضف أول مستوى — قهوة مجانية، تعديل خياطة، أو خصم — وسيعرف عملاؤك لماذا يعودون.",
  },
  badge: {
    active: "نشطة",
    paused: "موقوفة مؤقتاً",
  },
  actions: {
    edit: "تعديل",
    pause: "إيقاف مؤقت",
    reactivate: "إعادة التفعيل",
    delete: "حذف",
  },
  confirmDelete: (title) =>
    `حذف «${title}» نهائياً؟ يُحتفظ بسجل المكافآت التي استُبدلت سابقاً.`,
  deleteAria: (title) => `حذف ${title}`,
  affordable: (count) =>
    count === 1
      ? "عميل واحد لديه الرصيد الكافي لاستبدالها."
      : count === 2
        ? "عميلان لديهما الرصيد الكافي لاستبدالها."
        : count >= 3 && count <= 10
          ? `${count} عملاء لديهم الرصيد الكافي لاستبدالها.`
          : `${count} عميلاً لديهم الرصيد الكافي لاستبدالها.`,
  noAffordable: "لم يبلغ أي عميل هذا المستوى بعد.",
  tip: "نصيحة: تكلفة أول مكافأة هي أيضاً الهدف المعروض على البطاقة (« بقي 3 طوابع قبل قهوة مجانية »). أبقِ مستوياتك بترتيب تصاعدي لقراءة واضحة.",
  form: {
    editEyebrow: "تعديل",
    newEyebrow: "جديدة",
    editTitle: "تعديل المكافأة",
    newTitle: "إضافة مكافأة",
    closeLabel: "إغلاق النموذج",
    titleLabel: "اسم المكافأة",
    titlePlaceholder: "مثال: قهوة مجانية",
    titleHint: "ما يراه العميل على بطاقته وعند المنضدة.",
    costLabel: "التكلفة",
    descriptionLabel: "الوصف",
    optional: "(اختياري)",
    descriptionPlaceholder: "مثال: إسبريسو أو لونغو على اختيارك.",
    activeAria: "مكافأة نشطة",
    activeLabel: "مكافأة نشطة",
    activeDescription: "ظاهرة على البطاقات ومعروضة عند المنضدة.",
    pausedDescription: "موقوفة مؤقتاً: مخفية عن البطاقات مع حفظ السجل.",
    saving: "جارٍ الحفظ…",
    saveEdit: "حفظ التعديلات",
    saveNew: "إضافة المكافأة",
    cancel: "إلغاء",
    savedFallback: "تم حفظ المكافأة.",
  },
};
