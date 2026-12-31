import type { JoinMessages } from "../fr/join";

export const join: JoinMessages = {
  meta: {
    notFound: "البرنامج غير موجود",
    title: (merchantName) => `بطاقة الوفاء · ${merchantName}`,
    descriptionFallback: (merchantName) =>
      `انضم إلى برنامج الوفاء لدى ${merchantName}: كل زيارة لها مكافأتها.`,
  },
  header: {
    poweredByBefore: "مدعوم من ",
    poweredByBrand: "جايزة",
  },
  hero: {
    eyebrow: "برنامج الوفاء",
    defaultTagline: "كل زيارة لها مكافأتها.",
    cta: "احصل على بطاقتي",
    stampsSummary: (amount, unit, goal) => `${amount} ${unit} عن كل زيارة · ${goal} خانات`,
    pointsSummary: (amount) => `${amount} نقطة عن كل زيارة`,
  },
  card: {
    eyebrow: "بطاقتك",
    stampsTitle: "طابع عند كل مرور.",
    pointsTitle: "نقاط عند كل مرور.",
    stampsBody: (amount, unit) =>
      `في كل زيارة تكسب بطاقتك ${amount} ${unit}. وعندما تمتلئ الخانات، تكون مكافأتك بانتظارك عند المنضدة.`,
    pointsBody: (amount) =>
      `في كل زيارة تكسب بطاقتك ${amount} نقطة. وبمجرد أن تجمع نقاطاً كافية، استبدلها بمكافأة عند المنضدة.`,
    rewardFallback: "مكافأتك",
    cases: (goal) => `${goal} خانات`,
    sample: (goal) => `مثال على التقدّم: 3 زيارات من ${goal}.`,
  },
  steps: {
    eyebrow: "كيف يعمل",
    items: [
      {
        title: "1. أنشئ بطاقتك هنا",
        body: () => "تبقى على هذا الهاتف، ويمكن الوصول إليها برابط بسيط. دون تطبيق يُثبَّت.",
      },
      {
        title: "2. اعرض رمز QR عند المنضدة",
        body: (unit) => `يمسحه الموظفون في ثانية ويضيفون ${unit} إلى بطاقتك.`,
      },
      {
        title: "3. استمتع بمكافأتك",
        body: () => "بمجرد أن يبلغ رصيدك العتبة، تُفتح المكافأة وتُمنح عند المنضدة.",
      },
    ],
  },
  rewards: {
    eyebrow: "المكافآت",
    title: "ما ينتظرك.",
    empty: "أول المكافآت قادمة قريباً. بطاقتك صالحة بالفعل.",
    firstBadge: "الأقرب",
    meta: (cost, unit, visits) => {
      const visitsWord =
        visits === 1
          ? "زيارة واحدة"
          : visits === 2
            ? "زيارتان"
            : visits >= 3 && visits <= 10
              ? `${visits} زيارات`
              : `${visits} زيارة`;
      return `${cost} ${unit} · أي نحو ${visitsWord}`;
    },
  },
  rules: {
    eyebrow: "المزايا",
    title: "لمسات إضافية.",
    welcome: (amount, unit) => `+${amount} ${unit} عند التسجيل`,
    birthday: (amount, unit) => `+${amount} ${unit} يوم عيد ميلادك`,
    happyHour: (days, start, end) => `×2 ${days}، من ${start} إلى ${end}`,
    tierSilver: (visits, bonus, unit) =>
      bonus > 0
        ? `المستوى الفضي من ${visits} زيارة: +${bonus} ${unit} لكل زيارة`
        : `المستوى الفضي من ${visits} زيارة`,
    tierGold: (visits, bonus, unit) =>
      bonus > 0
        ? `المستوى الذهبي من ${visits} زيارة: +${bonus} ${unit} لكل زيارة`
        : `المستوى الذهبي من ${visits} زيارة`,
    referral: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
      if (referrerBonus > 0 && refereeBonus > 0) {
        return `الإحالة: +${referrerBonus} ${referrerUnit} للمُحيل، +${refereeBonus} ${refereeUnit} للمُحال عند أول زيارة للمُحال`;
      }
      if (referrerBonus > 0) return `الإحالة: +${referrerBonus} ${referrerUnit} للمُحيل عند أول زيارة للمُحال`;
      return `الإحالة: +${refereeBonus} ${refereeUnit} للمُحال عند أول زيارة له`;
    },
  },
  aside: {
    note: "أقل من 30 ثانية · دون كلمة مرور تُحفظ",
  },
  footer: {
    conditions: "الشروط",
    privacy: "الخصوصية",
    note: "بريدك الإلكتروني مشفّر ولا يظهر أبداً لدى المتجر.",
  },
  form: {
    heading: "احصل على بطاقتك",
    intro: "تظهر فوراً على هذا الهاتف. احفظ هذه الصفحة في مفضلتك.",
    fullTitle: "هذا البرنامج مكتمل حالياً.",
    fullBody: (merchantName) =>
      `بلغ ${merchantName} الحد الأقصى للعملاء في عرضه المجاني. عُد قريباً، أو اطلب منه الانتقال إلى Jaiza Pro.`,
    honeypotLabel: "الموقع الإلكتروني",
    emailLabel: "البريد الإلكتروني",
    optional: "(اختياري)",
    emailPlaceholder: "you@example.ma",
    emailHint:
      "للعثور على بطاقتك على هاتف آخر. بريدك الإلكتروني مشفّر ولا يظهر أبداً للمتجر.",
    firstNameLabel: "الاسم الأول",
    firstNamePlaceholder: "أمينة",
    firstNameHint: "لتخصيص رسائل برنامجك.",
    birthdayLabel: "عيد الميلاد",
    birthdayHint: "لتحصل على مكافأة صغيرة يوم عيد ميلادك. اليوم والشهر يكفيان.",
    birthdayMonthLabel: "الشهر",
    birthdayDayLabel: "اليوم",
    birthdayMonthPlaceholder: "الشهر",
    birthdayDayPlaceholder: "اليوم",
    consentsLegend: "الموافقات",
    termsBefore: "أوافق على ",
    termsLink: "شروط الاستخدام",
    termsAfter: (merchantName) => ` الخاصة ببرنامج الوفاء لدى ${merchantName}.`,
    privacyBefore:
      "أوافق على معالجة بياناتي (البطاقة، الزيارات، البريد الإلكتروني إن قُدّم) وفق ",
    privacyLink: "سياسة الخصوصية",
    privacyAfter: ".",
    marketingBefore: (merchantName) => `أوافق على تلقّي عروض ${merchantName} `,
    marketingOptional: "(اختياري — لا يُرسل أي بريد في العرض التجريبي)",
    marketingAfter: ".",
    pending: "جارٍ إنشاء بطاقتك…",
    primary: "احصل على بطاقتي",
    primaryFull: "البرنامج مكتمل",
    existing:
      "لديك بطاقة بالفعل؟ استخدم البريد الإلكتروني نفسه: سنجدها لك. بدون بريد، لا تُطلب أي بيانات اتصال — وتبقى بطاقتك على هذا الهاتف.",
    visitEquals: (amount, unit) => `زيارة واحدة = ${amount} ${unit}`,
    cardTypeStamps: "بطاقة طوابع",
    cardTypePoints: "بطاقة نقاط",
    referralInvite: (code, bonus, unit) =>
      bonus > 0
        ? `لقد دعاك ${code}: +${bonus} ${unit} تُضاف عند أول زيارة لك.`
        : `لقد دعاك ${code}.`,
    referralInviteNote:
      "تُضاف مكافأة الإحالة إلى بطاقتك تلقائيًا بعد أول زيارة لك عند المنضدة.",
  },
};
