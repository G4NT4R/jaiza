import type { MerchantActivityMessages } from "../fr/merchant-activity";

export const merchantActivity: MerchantActivityMessages = {
  meta: {
    title: "سجل النشاط",
  },
  header: {
    eyebrow: "التتبع",
    title: "سجل النشاط",
    description: "جميع إجراءات الفريق على نقاط البيع، مؤرخة وموقعة.",
  },
  filters: {
    label: "تصفية حسب نقطة البيع",
    all: "جميع نقاط البيع",
    apply: "عرض",
  },
  table: {
    actor: "العضو",
    action: "الإجراء",
    location: "نقطة البيع",
    date: "التاريخ",
    details: "التفاصيل",
  },
  emptyTitle: "لا يوجد نشاط بعد",
  emptyBody: "ستظهر هنا عمليات الإنشاء والتعديل والحذف وعمليات الصندوق.",
  merchantWide: "كل النشاط التجاري",
  count: (n: number) => `${n} حدث`,
  note: "يحتفظ السجل بآخر 200 إجراء لنشاطك التجاري.",
};

