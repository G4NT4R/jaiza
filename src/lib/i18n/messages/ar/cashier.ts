import type { CashierMessages } from "../fr/cashier";

/** Arabic counted noun: 1, 2, 3–10 and 11+ forms. */
function counted(count: number, one: string, two: string, few: string, many: string): string {
  if (count === 1) return one;
  if (count === 2) return two;
  if (count >= 3 && count <= 10) return few;
  return many;
}

function visits(count: number): string {
  return counted(count, "زيارة واحدة", "زيارتان", `${count} زيارات`, `${count} زيارة`);
}

export const cashier: CashierMessages = {
  meta: {
    title: "مساحة أمين الصندوق",
    claimTitle: "تفعيل أمين صندوق",
  },
  denied: {
    badge: "مساحة أمين الصندوق",
    title: "هذا الجهاز غير متصل.",
    ownerBody:
      "هذا الجهاز غير مفعّل كأمين صندوق. بصفتك المسؤول، يمكنك المسح من مساحتك الخاصة.",
    guestBody:
      "لاستخدام هذا الجهاز عند المنضدة، افتح رابط الوصول الذي يُستخدم مرة واحدة والمقدَّم من مسؤول المتجر. تجده في مساحته «أمناء الصندوق».",
    ownerScan: "امسح من مساحة المسؤول",
    ownerManage: "إدارة أمناء الصندوق",
    ownerLogin: "أنا مسؤول المتجر",
    discover: "اكتشف جايزة",
  },
  page: {
    roleLabel: "أمين الصندوق",
    mobileTitle: (deviceName) => `المنضدة · ${deviceName}`,
    eyebrow: "المنضدة",
    title: "تسجيل زيارة",
    body:
      "امسح بطاقة العميل أو أدخل رمزها، ثم أضف زيارته أو امنحه مكافأته. وكل ما عدا ذلك في جايزة يبقى بعيداً عن متناول هذا الجهاز.",
    footerBefore: "وصول محدود لأمين الصندوق · ",
    footerAfter: " · مدعوم من ",
  },
  logout: {
    confirm:
      "تسجيل الخروج من هذا الجهاز؟ سيحتاج المسؤول إلى رابط جديد لإعادة استخدامه.",
    button: "تسجيل الخروج",
    pending: "جارٍ تسجيل الخروج…",
    error: "فشل تسجيل الخروج. أعد المحاولة.",
  },
  claim: {
    badge: "مساحة أمين الصندوق",
    eyebrow: "دعوة إلى المنضدة",
    title: (deviceName) => `مرحباً، ${deviceName}.`,
    bodyBefore: "فعّل هذا الجهاز لتسجيل الزيارات ومنح مكافآت عملاء ",
    bodyAfter: ".",
    permission:
      "وصول محدود بالمنضدة: البحث عن بطاقة، وإضافة زيارة، ومنح مكافأة. لا إحصائيات ولا قائمة عملاء ولا إعدادات.",
    validity: "هذا الرابط صالح لمدة 15 دقيقة ويعمل مرة واحدة فقط.",
    invalidTitle: "هذا الرابط لم يعد صالحاً.",
    invalidBody:
      "انتهت صلاحيته أو استُخدم بالفعل أو أُلغي الجهاز. اطلب من مسؤول المتجر إنشاء رابط جديد من مساحته «أمناء الصندوق».",
    backHome: "العودة إلى الرئيسية",
    footerBefore: "مدعوم من ",
    footerAfter: " — عرض توضيحي لمحفظة أعمال، دون حاجة إلى أي بيانات حقيقية.",
    fallbackExpired: "هذا الرابط لم يعد صالحاً. اطلب رابطاً جديداً من المسؤول.",
    fallbackNetwork: "تعذّر الاتصال. تحقق من الشبكة ثم أعد المحاولة.",
    activate: (deviceName) => `تفعيل «${deviceName}»`,
    activating: "جارٍ التفعيل…",
    noteDevice: "يحتفظ هذا الجهاز بوصول الماسح الضوئي إلى أن يلغيه المسؤول.",
    notePassword: "لا حاجة إلى كلمة مرور: هذا الرابط أحادي الاستخدام يقوم مقام الدعوة.",
  },
  terminal: {
    day: {
      aria: "عداد اليوم",
      visits: "زيارات اليوم",
      rewards: "مكافآت اليوم",
    },
    lookup: {
      shortCode: "أدخل الرمز المكتوب على البطاقة (مثل C-7K2M9Q).",
      sessionExpired: "انتهت صلاحية جلستك. سجّل الدخول مجدداً للمتابعة.",
      fallback: "تعذّر البحث عن هذه البطاقة.",
      scanned: (code) => `تم مسح البطاقة ${code}.`,
      multiple: (count) => `${count} بطاقات تطابق هذا الرمز القصير. اختر البطاقة الصحيحة.`,
      matchesTitle: "البطاقات المطابقة",
      network: "يلزم الاتصال للبحث عن بطاقة. تحقق من الشبكة ثم أعد المحاولة.",
    },
    camera: {
      unsupported:
        "هذا المتصفح لا يتيح الوصول إلى الكاميرا (يلزم HTTPS أو localhost). أدخل الرمز يدوياً.",
      notCard: "رمز QR هذا ليس بطاقة جايزة. اطلب من العميل فتح بطاقته.",
      denied:
        "رُفض الوصول إلى الكاميرا. اسمح به من إعدادات المتصفح، أو أدخل الرمز يدوياً.",
      notFound: "لم يُعثر على كاميرا في هذا الجهاز. أدخل الرمز يدوياً.",
      openFailed: "تعذّر فتح الكاميرا. أدخل الرمز يدوياً.",
    },
    sync: {
      expired: "انتهت الجلسة: تعذّرت المزامنة. سجّل الدخول مجدداً.",
      failed: "فشلت المزامنة. ستُعاد المحاولة عند عودة الشبكة.",
      partial: (synced, rejected, reason) =>
        `تمت مزامنة ${counted(synced, "عملية واحدة", "عمليتان", `${synced} عمليات`, `${synced} عملية`)}. ورُفض ${counted(rejected, "واحدة", "اثنتان", `${rejected} عمليات`, `${rejected} عملية`)}: ${reason}`,
      done: (synced) =>
        `تمت مزامنة ${visits(synced)} دون اتصال. البطاقات محدّثة.`,
      rejected: "رُفضت العمليات المعلّقة.",
      unknownCard: "البطاقة غير موجودة",
      offline: "لا يزال الاتصال مقطوعاً: تبقى الزيارات في قائمة الانتظار على هذا الجهاز.",
    },
    credit: {
      failed: "تعذّر تسجيل الزيارة.",
      duplicate: (code) =>
        `سبق احتساب هذه الزيارة للبطاقة ${code}. لم يُضف شيء مرتين.`,
      success: (amount, unit, code, balance, balanceUnit) =>
        `+${amount} ${unit} للبطاقة ${code} · الرصيد الجديد: ${balance} ${balanceUnit}.`,
      offline: (code) =>
        `دون اتصال: زيارة البطاقة ${code} في قائمة الانتظار. ستُزامن تلقائياً، دون احتساب مزدوج.`,
    },
    redeem: {
      offline:
        "منح المكافأة يحتاج إلى الشبكة للتحقق من الرصيد. أعد المحاولة عند عودة الاتصال.",
      failed: "تعذّر منح المكافأة.",
      success: (title, code, cost, unit, balance) =>
        `مُنحت «${title}» للبطاقة ${code} (−${cost} ${unit}). الرصيد الجديد: ${balance}.`,
      network: "انقطع الاتصال أثناء المنح. تحقق من رصيد العميل قبل إعادة المحاولة.",
    },
    undo: {
      lastStamp: (code) => `آخر طابع · ${code}`,
      button: (seconds) => `إلغاء آخر طابع (${seconds} ث)`,
      pending: "جارٍ الإلغاء…",
      success: (code, amount, unit, balance, balanceUnit) =>
        `أُلغي آخر طابع للبطاقة ${code} (−${amount} ${unit}) · الرصيد الجديد: ${balance} ${balanceUnit}.`,
      alreadyUndone: (code) => `سبق إلغاء هذا الطابع للبطاقة ${code}.`,
      failed: "تعذّر إلغاء هذا الطابع.",
      expired: "انتهت مهلة 30 ثانية: لم يعد ممكناً إلغاء هذا الطابع.",
      unavailable: "لم يعد ممكناً إلغاء هذا الطابع: توجد عملية أحدث على هذه البطاقة.",
      network: "يلزم الاتصال لإلغاء طابع. تحقق من الشبكة ثم أعد المحاولة.",
    },
    status: {
      online: "متصل",
      offline: "دون اتصال",
      visitStamps: (amount, unit) => `زيارة واحدة = +${amount} ${unit}`,
      visitPoints: (amount) => `زيارة واحدة = +${amount} نقطة`,
      happyHour: "الساعة السعيدة ×2",
      queued: (count) => `${count} في انتظار المزامنة`,
    },
    scanner: {
      eyebrow: "المنضدة",
      title: "امسح أو أدخل رمزاً",
      body: "وجّه الكاميرا نحو رمز QR الظاهر على بطاقة العميل، أو اكتب الرمز المكتوب أسفله.",
      videoAria: "معاينة الكاميرا لمسح رمز QR",
      starting: "جارٍ فتح الكاميرا…",
      placeQr: "ضع رمز QR داخل الإطار",
      unavailable: "الكاميرا غير متاحة",
      ready: "جاهز للمسح",
      cameraHint: "اسمح بالوصول إلى الكاميرا لقراءة رمز QR الخاص بالبطاقة، أو استخدم الرمز أدناه.",
      stopCamera: "إيقاف الكاميرا",
      retryCamera: "أعد المحاولة بالكاميرا",
      startCamera: "تشغيل الكاميرا",
      divider: "أو أدخل الرمز",
      codeLabel: "رمز العميل",
      search: "ابحث",
      hint: "الرمز مكتوب أسفل رمز QR على البطاقة (مثل C-7K2M9Q). يكفي رمز قصير (مثل 2M9Q) — اضغط Enter للبحث.",
      usbToggle: "وضع الماسح",
      usbReady: "الماسح جاهز: امسح الرمز لتبدأ عملية البحث تلقائياً.",
    },
    feedback: {
      title: "تنبيه المنضدة",
      hint: "يؤكد الزيارات والإلغاءات والأخطاء على هذا الجهاز.",
      sound: "الصوت",
      haptic: "الاهتزاز",
    },
    queue: {
      title: (count) => `${visits(count)} في الانتظار`,
      body: () =>
        "مسجّلة دون اتصال على هذا الجهاز. المزامنة آمنة: لكل عملية مرجع فريد.",
      syncing: "جارٍ المزامنة…",
      sync: "زامن",
      offline: "دون اتصال",
    },
    client: {
      rewardReady: "المكافأة جاهزة",
      visits: (count) => visits(count),
      lastVisit: (relative) => `آخر زيارة ${relative}`,
      firstVisit: "أول زيارة قادمة",
      overflow: (amount, unit) =>
        `+${amount} ${unit} بما يتجاوز البطاقة: يتواصل التقدّم نحو المستويات التالية.`,
      available: (title, cost, unit) => `«${title}» متاحة (${cost} ${unit}).`,
      remainingBefore: "بقي ",
      remainingAfter: (unit, title) => ` ${unit} قبل «${title}».`,
      noRewards: "لا توجد مكافآت نشطة حالياً.",
      redeemTitle: "منح مكافأة",
      redeemEmpty: "أضف مكافأة من «المكافآت» لتتمكن من منحها.",
      rewardAvailable: " · متاحة",
      rewardMissing: (missing, unit) => ` · بقي ${missing} ${unit}`,
      redeemButton: "امنح",
      creditPending: "جارٍ التسجيل…",
      creditStamps: (amount, unit) => `أضف +${amount} ${unit}`,
      creditPoints: (amount) => `أضف +${amount} نقطة`,
      creditNoteOnline: "تُسجَّل الزيارة فوراً. استخدمها مرة واحدة فقط لكل مرور.",
      creditNoteOffline: "دون اتصال: ستُدرج الزيارة في قائمة الانتظار ثم تُزامن تلقائياً.",
      joined: (date) => `مسجّل منذ ${date}`,
      newCard: "بطاقة جديدة",
    },
    empty: {
      title: "بطاقة العميل، بحركة واحدة.",
      body:
        "امسح رمز QR أو أدخل الرمز: يظهر الرصيد، وتضيف الزيارة أو تمنح المكافأة مباشرة.",
      step1: "يفتح العميل بطاقته على هاتفه ويعرض عليك رمز QR.",
      step2: "تمسح الرمز (أو تكتب الرمز C-XXXXXX) وتتحقق من رصيده.",
      step3Stamps: (amount, unit) => `تضيف +${amount} ${unit} عن الزيارة.`,
      step3Points: (amount) => `تضيف +${amount} نقطة عن الزيارة.`,
      step4: "إن كانت مكافأة جاهزة، امنحها: يتحدّث الرصيد.",
      offlineNote: "دون شبكة؟ يُدرج الطابع في قائمة الانتظار على هذا الجهاز ويُزامن لاحقاً.",
    },
  },
};
