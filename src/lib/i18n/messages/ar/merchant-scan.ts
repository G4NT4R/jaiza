import type { MerchantScanMessages } from "../fr/merchant-scan";

export const merchantScan: MerchantScanMessages = {
  meta: {
    title: "مسح بطاقة",
  },
  eyebrow: "نقطة البيع",
  title: "مسح بطاقة",
  description:
    "خطوة واحدة بين العميل ومكافأته: امسح رمز QR الموجود على بطاقته أو أدخل رمزه، ثم أضف الزيارة.",
  note: {
    lead: "معلومة مفيدة:",
    beforeCode: "تعمل الكاميرا عبر HTTPS أو على",
    afterCode:
      ". على جهاز بلا كاميرا (أو عبر HTTP غير الآمن)، يبقى إدخال الرمز متاحاً. عند انقطاع الشبكة، تُدرج الزيارات المضافة دون اتصال في قائمة انتظار وتُزامن تلقائياً عند عودة الاتصال — دون أن تُحتسب مرتين.",
  },
};
