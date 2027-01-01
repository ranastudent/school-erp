// UI text in Bangla (default) and English. Safe to import anywhere (server, client, edge).
// Data from the API (names, notices, the assistant's answers) is shown as the API sends it.
import type { AppRole } from "./rbac";

export type Lang = "bn" | "en";
export const LANGS: Lang[] = ["bn", "en"];
export const LANG_COOKIE = "erp_lang";
export const THEME_COOKIE = "erp_theme";

export function toLang(v: string | undefined | null): Lang {
  return v === "en" ? "en" : "bn";
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/** Numbers in the reader's script (Bangla digits in Bangla). */
export function num(lang: Lang, n: number | string): string {
  const s = String(n);
  return lang === "bn" ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : s;
}

export function dateText(lang: Lang, iso: string, withYear = true): string {
  return new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "Asia/Dhaka",
  });
}

type TicketStatus = "OPEN" | "ANSWERED" | "CLOSED";
type TicketCategory = "GENERAL" | "FEES" | "ACADEMIC" | "ATTENDANCE" | "LEAVE";

const bn = {
  meta: {
    title: (school: string) => `${school} — স্কুল ERP`,
    description: (school: string) => `শিক্ষক, ক্লাস, ফলাফল, ভর্তি ও ERP — ${school}`,
    login: "লগইন — ERP",
  },
  schoolFallback: "আদর্শ উচ্চ বিদ্যালয়",
  prefs: {
    language: "ভাষা",
    toLight: "লাইট থিমে যান",
    toDark: "ডার্ক থিমে যান",
  },
  roles: {
    SUPER_ADMIN: "সুপার অ্যাডমিন",
    HEADMASTER: "প্রধান শিক্ষক",
    TEACHER: "শিক্ষক",
    ACCOUNTANT: "হিসাব শাখা",
    STUDENT: "শিক্ষার্থী",
    GUARDIAN: "অভিভাবক",
  } as Record<AppRole, string>,
  home: {
    login: "ERP লগইন",
    demo: "ডেমো দেখুন",
    welcome: (school: string) => `${school}-এ স্বাগতম`,
    tagline: "শিক্ষক, ক্লাস, ফলাফল ও ভর্তি সংক্রান্ত সব তথ্য এক জায়গায়।",
    greeting: (school: string) =>
      `আসসালামু আলাইকুম! আমি ${school}-এর সহায়ক। ভর্তি, বেতন, ছুটি, পরীক্ষা, নোটিশ বা যোগাযোগ নিয়ে জিজ্ঞেস করুন।`,
    suggestions: ["ভর্তির তথ্য", "মাসিক বেতন কত?", "পরবর্তী ছুটি কবে?", "যোগাযোগের ঠিকানা"],
    badge: "স্কুল ম্যানেজমেন্ট ইআরপি",
    heroCta: "প্রতিটি রোল ঘুরে দেখুন",
    featuresTitle: "এক প্ল্যাটফর্মে পুরো স্কুল",
    features: [
      { icon: "👥", title: "প্রতিটি ভূমিকার আলাদা প্যানেল", body: "প্রধান শিক্ষক, শিক্ষক, হিসাব শাখা, শিক্ষার্থী ও অভিভাবক — প্রত্যেকে শুধু নিজের তথ্য দেখেন।" },
      { icon: "🔒", title: "বকেয়া থাকলে অটো লক", body: "বেতন বাকি থাকলে অ্যাডমিট কার্ড ও রেজাল্ট বন্ধ থাকে; পরিশোধ হলেই নিজে থেকে খুলে যায়।" },
      { icon: "🤖", title: "বাংলায় AI সহায়ক", body: "বেতন, হাজিরা, ফলাফল বা ভর্তি নিয়ে প্রশ্ন করুন — উত্তর আসে স্কুলের আসল তথ্য থেকে।" },
      { icon: "📱", title: "ওয়েব ও অ্যান্ড্রয়েড", body: "বাংলা/ইংরেজি, লাইট/ডার্ক মোড, মোবাইলে ঠিকঠাক — সাথে অ্যান্ড্রয়েড অ্যাপ।" },
    ],
  },
  tutorial: {
    title: "কীভাবে ব্যবহার করবেন",
    sub: "আড়াই মিনিটের ভিডিওতে ধাপে ধাপে পুরো সিস্টেমটা ঘুরে দেখুন।",
    video: "স্কুল ERP ব্যবহারের ভিডিও নির্দেশিকা",
    audio: "ভিডিওর ভাষা",
    noVideo: "আপনার ব্রাউজার ভিডিও চালাতে পারছে না।",
    download: "ভিডিওটি ডাউনলোড করুন",
    steps: [
      "হোমপেজ, ভাষা ও লাইট/ডার্ক মোড বদলানো",
      "অ্যান্ড্রয়েড অ্যাপ ও লগইন ছাড়া AI সহায়ক",
      "লগইন ও এক ক্লিকে ডেমো অ্যাকাউন্ট",
      "প্রধান শিক্ষকের ড্যাশবোর্ড ও সহায়তা ইনবক্স",
      "শিক্ষক, ক্লাস টিচার ও হিসাব শাখার প্যানেল",
      "শিক্ষার্থী ও অভিভাবক: নিজের তথ্য, বকেয়া ও প্রশ্ন",
    ],
  },
  android: {
    title: "অ্যান্ড্রয়েড অ্যাপ",
    body: (version: string, kb: string, min: string) =>
      `ফোনে অ্যাপ হিসেবে ব্যবহার করুন — একই অ্যাকাউন্ট, একই সহায়ক। সংস্করণ ${version}, মাত্র ${kb} KB, অ্যান্ড্রয়েড ${min} বা নতুন।`,
    how: "কীভাবে ইনস্টল করবেন?",
    steps: [
      "নিচের বোতাম চেপে APK ফাইলটি ডাউনলোড করুন।",
      "ডাউনলোড শেষে ফাইলটি খুলুন। ফোন জানতে চাইলে এই ব্রাউজারকে \"অজানা অ্যাপ ইনস্টল\" করার অনুমতি দিন।",
      "\"ইনস্টল\" চাপুন, তারপর \"স্কুল ERP\" অ্যাপ খুলুন।",
    ],
  },
  login: {
    title: "ERP লগইন",
    sub: "শিক্ষার্থী, অভিভাবক, শিক্ষক ও স্টাফদের জন্য",
    username: "ইউজারনেম",
    password: "পাসওয়ার্ড",
    submit: "লগইন",
    wait: "অপেক্ষা করুন…",
    back: "← হোমপেজে ফিরুন",
    errRequired: "ইউজারনেম ও পাসওয়ার্ড দিন",
    errWrong: "ইউজারনেম বা পাসওয়ার্ড ভুল",
    errServer: "সার্ভারে সংযোগ করা যাচ্ছে না, একটু পরে আবার চেষ্টা করুন",
  },
  demo: {
    title: "ডেমো অ্যাকাউন্টে ঘুরে দেখুন",
    intro: "নিজের কোনো তথ্য ছাড়াই প্রতিটি রোল কীভাবে কাজ করে দেখুন। সব ডেমো অ্যাকাউন্টের পাসওয়ার্ড:",
    failed: "ডেমো লগইন হয়নি, একটু পরে আবার চেষ্টা করুন।",
    enter: "ঢুকুন",
    enterAs: (label: string) => `${label} হিসেবে ডেমোতে ঢুকুন`,
    locked: "ডেমো অ্যাকাউন্টে পাসওয়ার্ড বদল, পেমেন্ট বা ওয়েবসাইট পরিবর্তনের মতো কাজ বন্ধ রাখা হয়েছে।",
    notes: {} as Record<string, string>,
  },
  dash: {
    brand: "স্কুল ERP",
    support: "সহায়তা",
    classTeacher: " (ক্লাস টিচার)",
    logout: "লগআউট",
    demoBanner:
      "এটি একটি ডেমো অ্যাকাউন্ট। দেখা ও সহায়কের সাথে কথা বলা যাবে; পাসওয়ার্ড বদল, পেমেন্ট বা ওয়েবসাইট পরিবর্তনের মতো কাজ বন্ধ।",
    admin: {
      title: "সুপার অ্যাডমিন ড্যাশবোর্ড",
      sub: "প্রতিষ্ঠান, ইউজার ও একাডেমিক সেটআপ",
      classes: "ক্লাস",
      sections: "সেকশন",
      subjects: "বিষয়",
      users: "মোট ইউজার",
      byRole: "রোল অনুযায়ী ইউজার",
    },
    headmaster: {
      title: "প্রধান শিক্ষক ড্যাশবোর্ড",
      sub: "পুরো প্রতিষ্ঠানের সারসংক্ষেপ ও অনুমোদন",
      students: "শিক্ষার্থী",
      teachers: "শিক্ষক",
      sections: "সেকশন",
      staff: "শিক্ষকমণ্ডলী",
      name: "নাম",
      designation: "পদবি",
      qualification: "যোগ্যতা",
      classTeacher: "ক্লাস টিচার",
    },
    teacher: {
      title: "শিক্ষক ড্যাশবোর্ড",
      subjects: "আমার বিষয় ও ক্লাস",
      none: "কোনো বিষয় বরাদ্দ নেই",
      classTeacherOf: "ক্লাস টিচার হিসেবে",
      sectionLine: (cls: string, section: string, n: number) => `${cls} — সেকশন ${section} · ${num("bn", n)} জন শিক্ষার্থী`,
    },
    accounts: {
      title: "হিসাব শাখা ড্যাশবোর্ড",
      sub: "ফি, পেমেন্ট ও বকেয়া",
      students: "মোট শিক্ষার্থী",
      fees: "ফি মডিউল",
      feesSoon: "ফি স্ট্রাকচার, ইনভয়েস ও পেমেন্ট — ধাপ ৪-এ আসছে।",
    },
    student: {
      title: "শিক্ষার্থী ড্যাশবোর্ড",
      sub: "রুটিন, রেজাল্ট, ফি — সব এক জায়গায়",
      profile: "আমার প্রোফাইল",
      studentNo: "শিক্ষার্থী নং",
      cls: "ক্লাস",
      roll: "রোল",
      year: "শিক্ষাবর্ষ",
      guardian: "অভিভাবক",
    },
    guardian: {
      title: "অভিভাবক ড্যাশবোর্ড",
      sub: "আপনার সন্তানদের তথ্য",
      enrolment: (cls: string, section: string, roll: string | number) => `${cls} — ${section}, রোল ${roll}`,
      noEnrolment: "ভর্তি তথ্য নেই",
    },
  },
  tickets: {
    status: { OPEN: "অপেক্ষমাণ", ANSWERED: "উত্তর দেওয়া হয়েছে", CLOSED: "বন্ধ" } as Record<TicketStatus, string>,
    category: {
      GENERAL: "সাধারণ",
      FEES: "ফি",
      ACADEMIC: "পড়াশোনা ও ফলাফল",
      ATTENDANCE: "হাজিরা",
      LEAVE: "ছুটি",
    } as Record<TicketCategory, string>,
    mineTitle: "সহায়তা",
    mineSub: "সহায়কের মাধ্যমে পাঠানো আপনার প্রশ্ন ও উত্তর",
    none: "কোনো প্রশ্ন নেই",
    mineEmpty:
      "নিচের ডানদিকের \"সহায়তা\" বোতামে প্রশ্ন করুন। সহায়ক উত্তর না জানলে প্রশ্নটি শিক্ষক বা অফিসে পাঠাতে পারবেন।",
    answer: "উত্তর: ",
    inboxTitle: "সহায়তা ইনবক্স",
    inboxSub: (scope: string) => `সহায়কের মাধ্যমে আসা ${scope}`,
    scope: {
      TEACHER: "আপনি যে শাখার শ্রেণি শিক্ষক, সেই শাখার শিক্ষার্থী ও অভিভাবকদের প্রশ্ন",
      ACCOUNTANT: "ফি-সংক্রান্ত প্রশ্ন",
      HEADMASTER: "সব প্রশ্ন",
      SUPER_ADMIN: "সব প্রশ্ন",
    } as Record<string, string>,
    scopeDefault: "প্রশ্ন",
    noInbox: "ইনবক্স নেই",
    noInboxBody:
      "শ্রেণি শিক্ষক না হলে আপনার কাছে প্রশ্ন আসে না। ডানদিকের নিচের \"সহায়তা\" বোতামে নিজের কাজের হিসাব জিজ্ঞেস করতে পারেন।",
    inboxEmpty: "এখন উত্তরের অপেক্ষায় কোনো প্রশ্ন নেই।",
    student: "শিক্ষার্থী",
    replyForm: "উত্তর দিন",
    replyLabel: "উত্তর",
    replyPlaceholder: "উত্তর লিখুন…",
    send: "উত্তর পাঠান",
    close: "বন্ধ করুন",
    errShort: "উত্তর লিখুন (কমপক্ষে ২ অক্ষর)।",
    errSend: "উত্তর পাঠানো যায়নি।",
  },
  chat: {
    open: "সহায়তা চ্যাট খুলুন",
    closeChat: "সহায়তা চ্যাট বন্ধ করুন",
    openText: "💬 সহায়তা",
    closeText: "✕ বন্ধ",
    dialog: "সহায়তা চ্যাট",
    title: "সহায়ক",
    subtitle: "স্কুলের তথ্য থেকে উত্তর দেয়; না জানলে অফিসে পাঠায়",
    child: "সন্তান",
    whichChild: "কোন সন্তানের তথ্য",
    all: "সবাই",
    sources: "উৎস: ",
    typing: "লিখছে…",
    inputLabel: "আপনার প্রশ্ন",
    placeholder: "প্রশ্ন লিখুন…",
    send: "পাঠান",
    errors: {
      too_many_requests: "অনেক বেশি প্রশ্ন পাঠানো হয়েছে, কয়েক মিনিট পর আবার চেষ্টা করুন।",
      backend_unreachable: "সার্ভার এখন জেগে উঠছে, একটু পরে আবার পাঠান।",
      unauthenticated: "আবার লগইন করুন।",
      demo_read_only: "ডেমো অ্যাকাউন্টে এই কাজটি বন্ধ রাখা হয়েছে।",
    } as Record<string, string>,
    errDefault: "দুঃখিত, এখন উত্তর দেওয়া যাচ্ছে না। একটু পরে চেষ্টা করুন।",
    inquiry: {
      form: "অফিসে প্রশ্ন পাঠান",
      sent: "আপনার প্রশ্ন অফিসে পাঠানো হয়েছে। শীঘ্রই যোগাযোগ করা হবে।",
      name: "আপনার নাম",
      phone: "ফোন নম্বর",
      question: "প্রশ্ন",
      error: "নাম, সঠিক ফোন নম্বর ও প্রশ্ন দিন।",
      submit: "অফিসে পাঠান",
    },
    ticket: {
      form: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন",
      sent: "আপনার প্রশ্ন পাঠানো হয়েছে। উত্তর এলে \"সহায়তা\" পাতায় দেখতে পাবেন।",
      error: "পাঠানো যায়নি, আবার চেষ্টা করুন।",
      submit: "প্রশ্ন পাঠান",
    },
    leave: {
      form: "ছুটির আবেদন",
      sent: "ছুটির আবেদন জমা হয়েছে। অনুমোদন হলে জানতে পারবেন।",
      overlap: "এই তারিখে আগেই আবেদন আছে।",
      range: "তারিখ ঠিক করুন।",
      failed: "জমা দেওয়া যায়নি।",
      type: "ছুটির ধরন",
      types: { SICK: "অসুস্থতা", CASUAL: "নৈমিত্তিক", FAMILY: "পারিবারিক", OTHER: "অন্যান্য" },
      from: "শুরুর তারিখ",
      to: "শেষ তারিখ",
      reason: "কারণ",
      submit: "আবেদন জমা দিন",
    },
  },
  assistantIntro: {
    STUDENT: {
      greeting: "আমি তোমার সহায়ক। বকেয়া, রুটিন, হাজিরা, পরীক্ষা, রেজাল্ট বা ছুটির আবেদন নিয়ে জিজ্ঞেস করো।",
      suggestions: ["আমার বকেয়া কত?", "আজকের রুটিন", "এ বছরের হাজিরা", "রেজাল্ট"],
    },
    GUARDIAN: {
      greeting: "আমি আপনার সহায়ক। সন্তানের বকেয়া, হাজিরা, রুটিন, পরীক্ষা, রেজাল্ট বা ছুটির আবেদন নিয়ে জিজ্ঞেস করুন।",
      suggestions: ["বকেয়া কত?", "আজ কি উপস্থিত ছিল?", "রেজাল্ট", "ছুটির আবেদন করতে চাই"],
    },
    TEACHER: {
      greeting: "আমি আপনার সহায়ক। আজকের ক্লাস, বাকি হাজিরা, বাকি নম্বর, ছুটি বা অভিভাবকদের প্রশ্ন নিয়ে জিজ্ঞেস করুন।",
      suggestions: ["আজ আমার ক্লাস", "কোন হাজিরা বাকি?", "কোন নম্বর বাকি?", "অপেক্ষমাণ প্রশ্ন"],
    },
    ACCOUNTANT: {
      greeting: "আমি আপনার সহায়ক। আজকের আদায়, বকেয়া, অপেক্ষমাণ মওকুফ বা ফি-সংক্রান্ত প্রশ্ন নিয়ে জিজ্ঞেস করুন।",
      suggestions: ["আজকের আদায়", "মোট বকেয়া", "অপেক্ষমাণ মওকুফ", "ফি-সংক্রান্ত প্রশ্ন"],
    },
    HEADMASTER: {
      greeting: "আমি আপনার সহায়ক। অনুমোদন বাকি, আজকের হাজিরা, আদায়, খোলা প্রশ্ন বা ভর্তি জিজ্ঞাসা নিয়ে জিজ্ঞেস করুন।",
      suggestions: ["কী অনুমোদন বাকি?", "আজকের হাজিরা", "আজকের আদায়", "খোলা প্রশ্ন"],
    },
    SUPER_ADMIN: {
      greeting: "আমি আপনার সহায়ক। অনুমোদন বাকি, আজকের হাজিরা, আদায়, খোলা প্রশ্ন বা ভর্তি জিজ্ঞাসা নিয়ে জিজ্ঞেস করুন।",
      suggestions: ["কী অনুমোদন বাকি?", "আজকের হাজিরা", "খোলা প্রশ্ন", "নতুন জিজ্ঞাসা"],
    },
  } as Record<AppRole, { greeting: string; suggestions: string[] }>,
};

export type Messages = typeof bn;

const en: Messages = {
  meta: {
    title: (school) => `${school} — School ERP`,
    description: (school) => `Teachers, classes, results, admission and the ERP — ${school}`,
    login: "Sign in — ERP",
  },
  schoolFallback: "Adarsha High School",
  prefs: {
    language: "Language",
    toLight: "Switch to light theme",
    toDark: "Switch to dark theme",
  },
  roles: {
    SUPER_ADMIN: "Super admin",
    HEADMASTER: "Headmaster",
    TEACHER: "Teacher",
    ACCOUNTANT: "Accounts",
    STUDENT: "Student",
    GUARDIAN: "Guardian",
  },
  home: {
    login: "ERP sign in",
    demo: "View demo",
    welcome: (school) => `Welcome to ${school}`,
    tagline: "Teachers, classes, results and admission — everything in one place.",
    greeting: (school) =>
      `Hello! I'm the ${school} assistant. Ask me about admission, fees, holidays, exams, notices or how to reach us.`,
    suggestions: ["Admission info", "What is the monthly fee?", "When is the next holiday?", "Contact address"],
    badge: "School management ERP",
    heroCta: "Explore every role",
    featuresTitle: "The whole school on one platform",
    features: [
      { icon: "👥", title: "A panel for every role", body: "Headmaster, teachers, accounts, students and guardians — each sees only what is theirs." },
      { icon: "🔒", title: "Automatic dues lock", body: "Unpaid fees hide the admit card and result; they unlock by themselves once paid." },
      { icon: "🤖", title: "AI assistant in Bangla", body: "Ask about fees, attendance, results or admission — answers come from the school's live data." },
      { icon: "📱", title: "Web and Android", body: "Bangla/English, light/dark mode, mobile-friendly — plus an Android app." },
    ],
  },
  tutorial: {
    title: "How to use",
    sub: "A step-by-step, two-and-a-half-minute tour of the whole system.",
    video: "School ERP video guide",
    audio: "Video language",
    noVideo: "Your browser can't play this video.",
    download: "Download the video",
    steps: [
      "Home page, language and light/dark mode",
      "Android app and the AI assistant without signing in",
      "Sign in and one-click demo accounts",
      "Headmaster dashboard and support inbox",
      "Teacher, class teacher and accounts panels",
      "Students and guardians: own records, dues and questions",
    ],
  },
  android: {
    title: "Android app",
    body: (version, kb, min) =>
      `Use it as an app on your phone — same account, same assistant. Version ${version}, only ${kb} KB, Android ${min} or newer.`,
    how: "How to install?",
    steps: [
      "Tap the button below to download the APK file.",
      "Open the file when the download finishes. If your phone asks, allow this browser to \"install unknown apps\".",
      "Tap \"Install\", then open the \"School ERP\" app.",
    ],
  },
  login: {
    title: "ERP sign in",
    sub: "For students, guardians, teachers and staff",
    username: "Username",
    password: "Password",
    submit: "Sign in",
    wait: "Please wait…",
    back: "← Back to the home page",
    errRequired: "Enter your username and password",
    errWrong: "Wrong username or password",
    errServer: "Can't reach the server, please try again shortly",
  },
  demo: {
    title: "Explore with a demo account",
    intro: "See how every role works without any personal details. Password for all demo accounts:",
    failed: "Demo sign-in failed, please try again shortly.",
    enter: "Enter",
    enterAs: (label) => `Enter the demo as ${label}`,
    locked: "Demo accounts can't change passwords, take payments or edit the website.",
    notes: {
      "demo.admin": "Sees everything",
      "demo.headmaster": "Approvals, attendance, results",
      "demo.teacher": "Class teacher of Class 8-A",
      "demo.accountant": "Collections and dues",
      "demo.student": "Class 8-A, no dues",
      "demo.guardian": "Two children, one has dues",
    },
  },
  dash: {
    brand: "School ERP",
    support: "Support",
    classTeacher: " (class teacher)",
    logout: "Sign out",
    demoBanner:
      "This is a demo account. You can look around and talk to the assistant; changing passwords, payments and website changes are turned off.",
    admin: {
      title: "Super admin dashboard",
      sub: "Institution, users and academic setup",
      classes: "Classes",
      sections: "Sections",
      subjects: "Subjects",
      users: "Total users",
      byRole: "Users by role",
    },
    headmaster: {
      title: "Headmaster dashboard",
      sub: "Overview of the whole institution and approvals",
      students: "Students",
      teachers: "Teachers",
      sections: "Sections",
      staff: "Teaching staff",
      name: "Name",
      designation: "Designation",
      qualification: "Qualification",
      classTeacher: "Class teacher",
    },
    teacher: {
      title: "Teacher dashboard",
      subjects: "My subjects and classes",
      none: "No subjects assigned",
      classTeacherOf: "As class teacher",
      sectionLine: (cls, section, n) => `${cls} — section ${section} · ${n} students`,
    },
    accounts: {
      title: "Accounts dashboard",
      sub: "Fees, payments and dues",
      students: "Total students",
      fees: "Fees module",
      feesSoon: "Fee structure, invoices and payments — coming in phase 4.",
    },
    student: {
      title: "Student dashboard",
      sub: "Routine, results, fees — all in one place",
      profile: "My profile",
      studentNo: "Student no.",
      cls: "Class",
      roll: "Roll",
      year: "Academic year",
      guardian: "Guardian",
    },
    guardian: {
      title: "Guardian dashboard",
      sub: "Your children",
      enrolment: (cls, section, roll) => `${cls} — ${section}, roll ${roll}`,
      noEnrolment: "No enrolment yet",
    },
  },
  tickets: {
    status: { OPEN: "Waiting", ANSWERED: "Answered", CLOSED: "Closed" },
    category: {
      GENERAL: "General",
      FEES: "Fees",
      ACADEMIC: "Studies and results",
      ATTENDANCE: "Attendance",
      LEAVE: "Leave",
    },
    mineTitle: "Support",
    mineSub: "Questions you sent through the assistant, and their replies",
    none: "No questions",
    mineEmpty:
      "Ask through the \"Support\" button at the bottom right. If the assistant doesn't know, you can send the question to a teacher or the office.",
    answer: "Reply: ",
    inboxTitle: "Support inbox",
    inboxSub: (scope) => `${scope} that came through the assistant`,
    scope: {
      TEACHER: "Questions from students and guardians of the section you are class teacher of",
      ACCOUNTANT: "Fee questions",
      HEADMASTER: "All questions",
      SUPER_ADMIN: "All questions",
    },
    scopeDefault: "Questions",
    noInbox: "No inbox",
    noInboxBody:
      "Questions only come to class teachers. You can still ask the \"Support\" button at the bottom right about your own work.",
    inboxEmpty: "No questions are waiting for a reply.",
    student: "Student",
    replyForm: "Reply",
    replyLabel: "Reply",
    replyPlaceholder: "Write a reply…",
    send: "Send reply",
    close: "Close",
    errShort: "Write a reply (at least 2 characters).",
    errSend: "The reply could not be sent.",
  },
  chat: {
    open: "Open support chat",
    closeChat: "Close support chat",
    openText: "💬 Support",
    closeText: "✕ Close",
    dialog: "Support chat",
    title: "Assistant",
    subtitle: "Answers from the school's records; hands over to the office when it doesn't know",
    child: "Child",
    whichChild: "Which child",
    all: "All",
    sources: "Sources: ",
    typing: "Typing…",
    inputLabel: "Your question",
    placeholder: "Type a question…",
    send: "Send",
    errors: {
      too_many_requests: "Too many questions — please try again in a few minutes.",
      backend_unreachable: "The server is waking up, please send again shortly.",
      unauthenticated: "Please sign in again.",
      demo_read_only: "This is turned off for demo accounts.",
    },
    errDefault: "Sorry, I can't answer right now. Please try again shortly.",
    inquiry: {
      form: "Send a question to the office",
      sent: "Your question was sent to the office. They will contact you soon.",
      name: "Your name",
      phone: "Phone number",
      question: "Question",
      error: "Enter your name, a valid phone number and your question.",
      submit: "Send to the office",
    },
    ticket: {
      form: "Ask a teacher or the office",
      sent: "Your question was sent. You'll see the reply on the \"Support\" page.",
      error: "Could not send, please try again.",
      submit: "Send question",
    },
    leave: {
      form: "Leave application",
      sent: "Leave application submitted. You'll be told once it is approved.",
      overlap: "There is already an application for these dates.",
      range: "Please check the dates.",
      failed: "Could not submit.",
      type: "Leave type",
      types: { SICK: "Sick", CASUAL: "Casual", FAMILY: "Family", OTHER: "Other" },
      from: "From",
      to: "To",
      reason: "Reason",
      submit: "Submit application",
    },
  },
  assistantIntro: {
    STUDENT: {
      greeting: "I'm your assistant. Ask about dues, your routine, attendance, exams, results or applying for leave.",
      suggestions: ["How much do I owe?", "Today's routine", "Attendance this year", "Results"],
    },
    GUARDIAN: {
      greeting: "I'm your assistant. Ask about your child's dues, attendance, routine, exams, results or applying for leave.",
      suggestions: ["How much is due?", "Was my child present today?", "Results", "I want to apply for leave"],
    },
    TEACHER: {
      greeting: "I'm your assistant. Ask about today's classes, pending attendance or marks, leave, or guardians' questions.",
      suggestions: ["My classes today", "Which attendance is pending?", "Which marks are pending?", "Open questions"],
    },
    ACCOUNTANT: {
      greeting: "I'm your assistant. Ask about today's collection, dues, pending waivers or fee questions.",
      suggestions: ["Today's collection", "Total dues", "Pending waivers", "Fee questions"],
    },
    HEADMASTER: {
      greeting: "I'm your assistant. Ask about pending approvals, today's attendance, collections, open questions or admission inquiries.",
      suggestions: ["What approvals are pending?", "Today's attendance", "Today's collection", "Open questions"],
    },
    SUPER_ADMIN: {
      greeting: "I'm your assistant. Ask about pending approvals, today's attendance, collections, open questions or admission inquiries.",
      suggestions: ["What approvals are pending?", "Today's attendance", "Open questions", "New inquiries"],
    },
  },
};

export const MESSAGES: Record<Lang, Messages> = { bn, en };

export function messages(lang: Lang): Messages {
  return MESSAGES[lang];
}
