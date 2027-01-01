import type { AppRole } from "@/lib/rbac";

/** Greeting and starter questions of the in-dashboard assistant, per role. */
export const ASSISTANT_INTRO: Record<AppRole, { greeting: string; suggestions: string[] }> = {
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
};

/** Where each role's "সহায়তা" page lives (inside its own dashboard path, so no extra RBAC rule). */
export const SUPPORT_PATH: Partial<Record<AppRole, string>> = {
  SUPER_ADMIN: "/dashboard/admin/support",
  HEADMASTER: "/dashboard/headmaster/support",
  TEACHER: "/dashboard/teacher/support",
  ACCOUNTANT: "/dashboard/accounts/support",
  STUDENT: "/dashboard/student/support",
  GUARDIAN: "/dashboard/guardian/support",
};
