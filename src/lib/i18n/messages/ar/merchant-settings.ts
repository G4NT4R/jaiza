import type { MerchantSettingsMessages } from "../fr/merchant-settings";

export const merchantSettings: MerchantSettingsMessages = {
  meta: {
    title: "الإعدادات",
  },
  header: {
    eyebrow: "الفريق والحساب",
    title: "الإعدادات",
    description:
      "ملفك الشخصي ونشاطك التجاري وأمان حسابك. تجد إعدادات برنامج الولاء في «قواعد البرنامج» و«هوية البطاقة».",
  },
  appearance: {
    title: "المظهر",
    description: "اختر السمة الفاتحة أو الداكنة أو المتوافقة مع جهازك.",
    note: "تُحفظ تفضيلاتك على هذا الجهاز وتُطبَّق على مساحة التاجر بأكملها، بما في ذلك جهاز الصندوق.",
  },
  profile: {
    title: "الملف الشخصي والنشاط التجاري",
    description: "ما يراه عملاؤك وفريقك.",
  },
  password: {
    title: "كلمة المرور",
    description: "غيّرها بانتظام، خصوصاً على جهاز مشترك.",
  },
  overview: {
    eyebrow: "مساحتك",
    title: "نظرة سريعة",
    merchant: "النشاط التجاري",
    location: "نقطة البيع",
    city: "المدينة",
    role: "الدور",
    roleOwner: "المسؤول",
    roleStaff: "الفريق",
    memberSince: "عضو منذ",
    viewPublicPage: "عرض صفحة التسجيل",
  },
  data: {
    title: "بيانات عملائك",
    email: "تُشفَّر عناوين بريد العملاء (AES-256-GCM) ولا تظهر أبداً في مساحتك.",
    export: "لا يحتوي تصدير CSV إلا على رمز البطاقة والرصيد وعدد الزيارات والتواريخ.",
    audit: "كل عملية مؤرَّخة وموقَّعة (المسؤول أو أمين الصندوق) لتبقى قابلة للتدقيق.",
  },
  demo: {
    strong: "عرض تجريبي ضمن ملف أعمال.",
    body: "تعيش البيانات في قاعدة SQLite محلية، والبريد والمدفوعات محاكاة. لا حاجة إلى أي بيانات حقيقية للعملاء.",
  },
  profileForm: {
    nameLabel: "اسمك",
    emailLabel: "بريد تسجيل الدخول",
    emailHint: "لا يمكن تغيير عنوان تسجيل الدخول في العرض التجريبي.",
    merchantSection: "نشاطك التجاري",
    merchantNameLabel: "اسم النشاط التجاري",
    merchantNameHint: "يظهر على بطاقات العملاء وملصق QR وصفحة التسجيل.",
    categoryLabel: "الفئة",
    cityLabel: "المدينة",
    pending: "جارٍ الحفظ…",
    submit: "حفظ الملف الشخصي",
  },
  googleReviews: {
    title: "تقييمات Google",
    description:
      "ادعُ عملاءك لترك تقييم على صفحتك على Google، دون واجهة برمجية أو مفتاح.",
  },
  googleReviewForm: {
    enabledLabel: "إظهار «اترك تقييمًا على Google» على بطاقات العملاء",
    enabledHint:
      "معطّل افتراضيًا. دعوة واحدة لكل عميل شهريًا؛ ولا ترتبط أي مكافأة بالتقييم المتروك.",
    urlLabel: "رابط صفحتك على Google",
    urlHint:
      "الصق الرابط العام لصفحتك على Google (https://www.google.com/maps/… أو https://g.page/…).",
    urlPlaceholder: "https://www.google.com/maps/place/…",
    pending: "جارٍ الحفظ…",
    submit: "حفظ إعدادات تقييمات Google",
  },
  passwordForm: {
    currentLabel: "كلمة المرور الحالية",
    newLabel: "كلمة المرور الجديدة",
    newHint: "8 أحرف على الأقل، تتضمن حرفاً واحداً ورقماً على الأقل.",
    confirmLabel: "تأكيد كلمة المرور الجديدة",
    showPasswords: "إظهار كلمات المرور",
    pending: "جارٍ التعديل…",
    submit: "تغيير كلمة المرور",
    securityNote: "للأمان، سيتم تسجيل خروج الأجهزة الأخرى المتصلة.",
  },
  categories: {
    "Café & salon de thé": "مقهى وصالون شاي",
    "Restaurant & snack": "مطعم ووجبات خفيفة",
    "Boulangerie & pâtisserie": "مخبزة وحلويات",
    "Épicerie fine": "بقالة فاخرة",
    "Beauté & coiffure": "تجميل وتصفيف شعر",
    "Mode & prêt-à-porter": "أزياء وملابس جاهزة",
    "Auto & lavage": "سيارات وغسيل",
    "Pharmacie & parapharmacie": "صيدلية ومستحضرات صحية",
    "Salle de sport": "قاعة رياضية",
    Autre: "أخرى",
  },
  cities: {
    Casablanca: "الدار البيضاء",
    Rabat: "الرباط",
    Marrakech: "مراكش",
    Fès: "فاس",
    Tanger: "طنجة",
    Agadir: "أكادير",
    Meknès: "مكناس",
    Oujda: "وجدة",
    Kénitra: "القنيطرة",
    Tétouan: "تطوان",
    Autre: "أخرى",
  },
};
