import type { CommonMessages } from "../fr/common";

export const common: CommonMessages = {
  skipToContent: "الانتقال إلى المحتوى الرئيسي",
  backHome: "العودة إلى الرئيسية",
  login: "تسجيل الدخول",
  signup: "أنشئ برنامجي",
  logout: "تسجيل الخروج",
  language: {
    label: "لغة العرض",
    pickerLabel: "لغة الواجهة",
    title: "اللغة",
    description: "اختر لغة الواجهة: الفرنسية أو العربية أو الإنجليزية.",
    note: "يتم حفظ اختيارك في ملف تعريف ارتباط على هذا الجهاز ويُطبَّق على جميع صفحات جايزة.",
  },
  theme: {
    label: "سمة العرض",
    title: "السمة",
    light: "فاتح",
    dark: "داكن",
    system: "النظام",
  },
  actions: {
    copy: "نسخ",
    copied: "تم النسخ!",
    printPoster: "طباعة الملصق",
  },
  autoRefresh: {
    label: "يُحدَّث تلقائياً",
    title: (seconds: number) => `تحديث تلقائي كل ${seconds} ثانية`,
  },
  tiers: {
    bronze: "برونزي",
    silver: "فضي",
    gold: "ذهبي",
  },
};
