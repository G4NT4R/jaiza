import type { MerchantQrMessages } from "../fr/merchant-qr";

export const merchantQr: MerchantQrMessages = {
  metaTitle: "رمز QR والملصق",
  eyebrow: "البرنامج",
  title: "رمز QR والملصق",
  description:
    "اطبع الملصق وضعه على طاولة البيع: يمسح العميل الرمز، ويحصل على بطاقته في عشر ثوانٍ، وكل زيارة تُحتسب.",
  downloadQr: "تحميل رمز QR (PNG)",
  link: {
    eyebrow: "رابط التسجيل",
    title: "الرابط خلف رمز QR",
    description:
      "يمكنك أيضاً مشاركته على واتساب أو إنستغرام أو في واجهة متجرك. إنه يفتح صفحة التسجيل الخاصة بك.",
    openClientPage: "فتح صفحة العميل",
    copyShareMessage: "نسخ رسالة المشاركة",
    shareMessage: (name: string, url: string) =>
      `انضم إلى برنامج الولاء ${name}: ${url}`,
  },
  tips: {
    heading: "وضع الملصق على طاولة البيع",
    print: "اطبع بحجم A4 عمودي (الملصق المجاور منسّق مسبقاً). ويفضل بالألوان.",
    place: "ضعه على ارتفاع الهاتف، قرب الصندوق أو على حامل البطاقات.",
    test: "جرّب رمز QR بهاتفك الخاص قبل عرضه.",
    freeLimit: (name: string, limit: number) =>
      `العرض المجاني: يمكن لـ ${name} استقبال حتى ${limit} عميلاً. بعد ذلك، تتوقف التسجيلات الجديدة حتى الانتقال إلى Pro.`,
  },
  poster: {
    programLabel: "برنامج الولاء",
    headlineLine1: "امسح الرمز،",
    headlineLine2: "والهدية",
    headlineAccent: "علينا.",
    taglineFallback: "بطاقة الولاء الخاصة بك، مباشرة على هاتفك.",
    qrAria: (name: string) => `رمز QR للانضمام إلى برنامج الولاء الخاص بـ ${name}`,
    step1: "امسح رمز QR هذا بكاميرا هاتفك.",
    step2Stamps: (count: string, unit: string) =>
      `احصل على بطاقتك: ${count} ${unit} في كل زيارة.`,
    step2Points: (count: string, unit: string) =>
      `احصل على بطاقتك: ${count} ${unit} في كل زيارة.`,
    step3Reward: (title: string, cost: string, unit: string) =>
      `اجمع واستمتع بـ «${title}» ابتداءً من ${cost} ${unit}.`,
    step3Generic: "اجمع واستمتع بمكافآت البرنامج.",
    noApp: (city: string) => `بدون تطبيق للتحميل · ${city}`,
    poweredBy: "مدعوم من",
  },
};
