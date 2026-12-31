import type { CardMessages } from "../fr/card";

export const card: CardMessages = {
  loyaltyCard: {
    defaultSubtitle: "بطاقة الوفاء",
    mode: {
      stamps: "طوابع",
      points: "نقاط",
    },
    progressLabel: "تقدّمك",
    balanceLabel: "رصيدك",
    visitStamps: (amount, unit) => `زيارة واحدة = ${amount} ${unit}`,
    casesLine: (filled, goal, overflow) =>
      `${filled} / ${goal} خانات${overflow > 0 ? ` · +${overflow}` : ""}`,
    visitPoints: (amount) => `زيارة واحدة = +${amount} نقطة`,
    progressAria: "التقدّم نحو المكافأة التالية",
    pointsShort: "نقطة",
    rewardReadyPrefix: "المكافأة جاهزة:",
    rewardReadyBody: (title) => `${title}. بانتظارك عند المنضدة.`,
    remainingBefore: "بقي ",
    remainingAfter: (title) => ` قبل «${title}».`,
    noRewards: "مكافآت هذا البرنامج قادمة قريباً.",
    codeLabel: "رمز العميل",
    memberSince: (date) => `عضو منذ ${date}`,
    presentAtCounter: "اعرض هذه البطاقة عند المنضدة",
    stampGridAria: (count, unit, cells) => `${count} ${unit} من ${cells}`,
  },
  page: {
    meta: {
      notFound: "البطاقة غير موجودة",
      title: (merchantName) => `بطاقتي · ${merchantName}`,
      description: (merchantName, balance, unit) =>
        `بطاقة الولاء الخاصة بك لدى ${merchantName}: ${balance} ${unit}.`,
    },
    newBanner: {
      title: "مرحباً! بطاقتك جاهزة.",
      body: "احفظ هذه الصفحة في مفضلتك (أو أضفها إلى شاشتك الرئيسية): سترافقك في كل زيارة.",
    },
    returningBanner: {
      title: "لقد وجدنا بطاقتك مجدداً.",
      body: "رصيدك وسجلك كما هما. إلى لقاء قريب عند المنضدة.",
    },
    eyebrow: "بطاقة الوفاء الخاصة بك",
    how: {
      eyebrow: "في كل زيارة",
      stamps: (amount, unit) => `يمسح الموظفون رمز QR الخاص بك ويضيفون ${amount} ${unit}.`,
      points: (amount) => `يمسح الموظفون رمز QR الخاص بك ويضيفون ${amount} نقطة.`,
      ready: (title) =>
        `لديك ما يكفي لـ «${title}»: اطلبها عند المنضدة وستُخصم من بطاقتك.`,
      remaining: (remaining, unit, title) => `بقي ${remaining} ${unit} قبل «${title}».`,
      noRewards: "مكافآت هذا البرنامج قادمة قريباً.",
      noApp: "دون تطبيق يُثبَّت",
      memberSince: (date) => `عضو منذ ${date}`,
      visits: (count) => {
        const noun =
          count === 1
            ? "زيارة واحدة محتسبة"
            : count === 2
              ? "زيارتان محتسبتان"
              : count >= 3 && count <= 10
                ? `${count} زيارات محتسبة`
                : `${count} زيارة محتسبة`;
        return noun;
      },
      tierProgress: (current, next, remaining) => {
        const visits =
          remaining === 1
            ? "زيارة واحدة"
            : remaining === 2
              ? "زيارتان"
              : remaining >= 3 && remaining <= 10
                ? `${remaining} زيارات`
                : `${remaining} زيارة`;
        return `المستوى ${current} · بقي ${visits} قبل ${next}.`;
      },
      tierTop: (current) => `بلغت المستوى ${current}: استمتع بمكافأتك في كل زيارة.`,
    },
    rules: {
      eyebrow: "مزاياك",
      title: "قواعد البرنامج",
      welcome: (amount, unit) => `مكافأة الترحيب: +${amount} ${unit} عند التسجيل`,
      birthday: (amount, unit) =>
        `عيد الميلاد: +${amount} ${unit} يوم عيد ميلادك مرة واحدة في السنة`,
      happyHour: (days, start, end) => `الساعة السعيدة: ×2 ${days}، من ${start} إلى ${end}`,
      tierSilver: (visits, bonus, unit) =>
        bonus > 0
          ? `فضي من ${visits} زيارة: +${bonus} ${unit} لكل زيارة`
          : `فضي من ${visits} زيارة`,
      tierGold: (visits, bonus, unit) =>
        bonus > 0
          ? `ذهبي من ${visits} زيارة: +${bonus} ${unit} لكل زيارة`
          : `ذهبي من ${visits} زيارة`,
      referral: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `الإحالة: +${referrerBonus} ${referrerUnit} للمُحيل، +${refereeBonus} ${refereeUnit} للمُحال عند أول زيارة للمُحال`;
        }
        if (referrerBonus > 0) return `الإحالة: +${referrerBonus} ${referrerUnit} للمُحيل عند أول زيارة للمُحال`;
        return `الإحالة: +${refereeBonus} ${refereeUnit} للمُحال عند أول زيارة له`;
      },
    },
    qr: {
      eyebrow: "اعرضها عند المنضدة",
      aria: (code) => `رمز QR لبطاقتك ${code}`,
      hint: "امسح رمز QR هذا أو أملِ الرمز على الموظفين. هذه هي بطاقتك.",
      personal: "رمز شخصي — لا تشارك هذه الصفحة.",
    },
    rewards: {
      eyebrow: "مكافآتك",
      title: "ما يمكنك فتحه",
      empty: "المكافآت قادمة قريباً. رصيدك يبقى محتسباً.",
      ready: "جاهزة",
      multi: "لديك عدة مكافآت متاحة: يمكن للمنضدة منح عدة مكافآت متتالية.",
    },
    inbox: {
      eyebrow: "رسائلك",
      title: "رسائلك",
      empty: "لا توجد رسائل حالياً.",
      markRead: "تعليم كمقروءة",
      openedAt: (date) => `قُرئت في ${date}`,
    },
    notifications: {
      eyebrow: "الإشعارات",
      title: "كيف نصل إليك",
      body: "اختر القنوات التي تقبل بها استلام أخبار هذا المحل.",
      web: "صندوق وارد بطاقة الويب",
      email: "البريد الإلكتروني",
      whatsapp: "واتساب",
      save: "حفظ تفضيلاتي",
      saving: "جارٍ الحفظ…",
      saved: "تم حفظ التفضيلات.",
      unsubscribe: "إلغاء الاشتراك في جميع الإشعارات",
      unsubscribedTitle: "تم إلغاء اشتراكك في الإشعارات.",
      unsubscribedBody:
        "لن تصلك رسائل من هذا المحل بعد الآن. بطاقتك وطوابعك تبقى كما هي.",
      reactivate: "إعادة تفعيل الإشعارات",
    },
    googleReview: {
      eyebrow: "رأيك يهمنا",
      title: "تقييمك على Google",
      body: (merchantName) => `شارك تجربتك في ${merchantName} على صفحته على Google.`,
      cta: "اترك تقييمًا على Google",
      note: "لا ترتبط أي مكافأة بتقييمك: يبقى رأيك حرًا.",
      invitedTitle: "شكرًا لاهتمامك!",
      invitedBody:
        "لقد تلقيت دعوة لترك تقييم هذا الشهر. يمكنك تلقّي دعوة جديدة الشهر المقبل.",
    },
    referral: {
      eyebrow: "الإحالة",
      title: "ادعُ أصدقاءك",
      body: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `شارك رابطك: يحصل صديقك على +${refereeBonus} ${refereeUnit} وتحصل أنت على +${referrerBonus} ${referrerUnit} بعد أول زيارة له عند المنضدة.`;
        }
        if (referrerBonus > 0) {
          return `شارك رابطك: تحصل على +${referrerBonus} ${referrerUnit} بعد أول زيارة لصديقك.`;
        }
        return `شارك رابطك: يحصل صديقك على +${refereeBonus} ${refereeUnit} عند أول زيارة له عند المنضدة.`;
      },
      linkLabel: "رابط الإحالة الخاص بك",
      copy: "نسخ الرابط",
      copied: "تم نسخ الرابط",
      whatsapp: "المشاركة عبر واتساب",
      shareText: (merchantName, link) =>
        `انضم إلى برنامج الوفاء لدى ${merchantName} عبر رابطي: ${link}`,
      stats: (count, pendingCount, bonus, unit) => {
        const suffix = `+${bonus} ${unit} مكتسبة`;
        if (count > 0 && pendingCount > 0) {
          return `${count} ${count === 1 ? "صديق زار" : "أصدقاء زاروا"} · ${pendingCount} في الانتظار · ${suffix}`;
        }
        if (count > 0) {
          return `${count} ${count === 1 ? "صديق مدعو" : "أصدقاء مدعوون"} · ${suffix}`;
        }
        if (pendingCount > 0) {
          return `${pendingCount} ${pendingCount === 1 ? "صديق في انتظار أول زيارة" : "أصدقاء في انتظار أول زيارة"}`;
        }
        return "لا يوجد أصدقاء مدعوون بعد";
      },
      referredBy: (code) => `لقد تمت إحالتك بواسطة ${code}.`,
      note: "تُمنح المكافأة عند أول زيارة لكل صديق؛ ويبقى رمزك صالحًا ما دامت الإحالة مفعّلة.",
    },
    privacy:
      "هذه الصفحة هي وصولك الشخصي: تحتوي على رمز سري. إذا غيّرت هاتفك، فامسح رمز QR الموجود عند المنضدة بالبريد الإلكتروني نفسه لتجد بطاقتك.",
    footer: {
      conditions: "الشروط",
      privacy: "الخصوصية",
      question: (merchantName) => `لديك سؤال؟ تواصل مباشرة مع ${merchantName}.`,
    },
  },
};
