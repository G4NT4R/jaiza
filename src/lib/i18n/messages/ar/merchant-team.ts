import type { MerchantTeamMessages } from "../fr/merchant-team";

export const merchantTeam: MerchantTeamMessages = {
  meta: {
    title: "الفريق",
  },
  header: {
    eyebrow: "الوصول والأدوار",
    title: "الفريق",
    description:
      "أضف مديرين وأمناء صندوق، وحدّد لكل عضو نقطة بيع واحدة عند الحاجة.",
  },
  roles: {
    owner: "المالك",
    manager: "المدير",
    cashier: "أمين الصندوق",
  },
  roleHints: {
    owner: "وصول كامل: نقاط البيع، الفريق، سجل النشاط والاشتراك.",
    manager: "إدارة البرنامج والعملاء والطرفية. بدون وصول إلى الفريق أو الاشتراك.",
    cashier: "الوصول إلى طرفية الصندوق لنقطة البيع المعيّنة فقط.",
  },
  allLocations: "جميع نقاط البيع",
  scopeLocation: "نقطة البيع",
  create: {
    title: "إضافة عضو",
    description: "يسجّل العضو الدخول بهذا البريد الإلكتروني وكلمة المرور المختارة.",
    name: "الاسم الكامل",
    email: "بريد تسجيل الدخول",
    password: "كلمة مرور مؤقتة",
    passwordHint: "8 أحرف على الأقل، مع حرف ورقم.",
    role: "الدور",
    location: "نقطة البيع",
    locationAll: "جميع نقاط البيع",
    submit: "إضافة العضو",
    pending: "جارٍ الإضافة.",
  },
  listLabel: "أعضاء الفريق",
  you: "أنت",
  since: "منذ",
  update: "تحديث",
  updating: "جارٍ التحديث.",
  remove: "إزالة",
  removeConfirm: "إزالة هذا العضو؟ سيُلغى وصوله فوراً.",
  flash: {
    removed: "تمت إزالة العضو من الفريق.",
  },
  ownerLocked: "لا يمكن إزالة المالك أو تخفيض دوره.",
  empty: "لا يوجد أعضاء بعد.",
};

