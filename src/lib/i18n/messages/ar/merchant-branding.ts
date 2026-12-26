import type { MerchantBrandingMessages } from "../fr/merchant-branding";

export const merchantBranding: MerchantBrandingMessages = {
  metaTitle: "هوية البطاقة",
  eyebrow: "البرنامج",
  title: "هوية البطاقة",
  description:
    "تبدو البطاقة وكأنها خاصة بنشاطك التجاري، لا ببرنامج. اللون والشعار والعبارة: كل إعداد يظهر مباشرة في المعاينة وعلى بطاقات عملائك.",
  color: {
    heading: "لون البطاقة",
    description: "خلفية البطاقة، مع نص أبيض دائماً.",
    presetNames: {
      "#0D5C4B": "نعناع زليج",
      "#5B2A56": "باذنجاني",
      "#1E3A5F": "أزرق ليلي",
      "#7A2E2E": "طوبي",
      "#2F4858": "أردوازي",
    },
    colorAria: (name: string) => `لون ${name}`,
    customAria: "اختيار لون مخصص",
    customLabel: "لون مخصص",
    hexLabel: "الرمز السداسي عشري",
    contrastOk: (ratio: string) => `التباين ${ratio}:1 — مقروء`,
    contrastLow: (ratio: string) =>
      `التباين ${ratio}:1 مع الأبيض: منخفض جداً (4.5:1 كحد أدنى). اختر درجة أغمق.`,
    invalidHex: "أدخل لوناً سداسياً عشرياً صالحاً، مثال: #0D5C4B.",
  },
  logo: {
    heading: "الشعار",
    hint: "PNG أو JPEG أو WebP، بحد أقصى 200 كيلوبايت. بدون شعار، تظهر الأحرف الأولى للنشاط التجاري.",
    previewAlt: "معاينة الشعار",
    change: "تغيير الشعار",
    upload: "استيراد شعار",
    remove: "إزالة",
    errors: {
      format: "الصيغة غير مقبولة: استخدم PNG أو JPEG أو WebP.",
      tooHeavy: (kb: number) => `الشعار كبير جداً (${kb} كيلوبايت). الحد الأقصى 200 كيلوبايت.`,
      read: "تعذّرت قراءة هذا الملف. حاول مرة أخرى.",
    },
  },
  tagline: {
    heading: "عبارة الترحيب",
    hint: "سطر واحد تحت اسم النشاط التجاري، على البطاقة. اختياري.",
    placeholder: "المقهى الذي يعرفك.",
    suggestions: [
      "المقهى الذي يعرفك.",
      "فترتك المفضلة، على بعد خطوات.",
      "منتجات جيدة، قريبة منك.",
    ],
  },
  submit: {
    pending: "جارٍ الحفظ…",
    save: "حفظ الهوية",
    note: "يظهر فوراً على البطاقات وصفحة التسجيل.",
  },
  preview: {
    eyebrow: "معاينة مباشرة",
    note: "المكافآت المعروضة هي مكافآت برنامجك النشط. تبقى علامة Jaiza ظاهرة في تذييل البطاقة على جميع الخطط، بما فيها Pro.",
  },
};
