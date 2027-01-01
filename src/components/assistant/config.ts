import type { AppRole } from "@/lib/rbac";

// Greetings and starter questions per role live in src/lib/i18n.ts (assistantIntro).

/** Where each role's "সহায়তা" page lives (inside its own dashboard path, so no extra RBAC rule). */
export const SUPPORT_PATH: Partial<Record<AppRole, string>> = {
  SUPER_ADMIN: "/dashboard/admin/support",
  HEADMASTER: "/dashboard/headmaster/support",
  TEACHER: "/dashboard/teacher/support",
  ACCOUNTANT: "/dashboard/accounts/support",
  STUDENT: "/dashboard/student/support",
  GUARDIAN: "/dashboard/guardian/support",
};
