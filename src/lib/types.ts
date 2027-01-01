// Response shapes of the backend API (keep in sync with school-erp-backend).
import type { AppRole } from "./rbac";

export type AdminDashboard = {
  classes: number;
  sections: number;
  subjects: number;
  usersByRole: { role: AppRole; count: number }[];
};

export type HeadmasterDashboard = {
  students: number;
  sections: number;
  teachers: { id: string; name: string; designation: string; qualification: string; classTeacherOf: string[] }[];
};

export type TeacherDashboard = {
  designation: string;
  qualification: string;
  subjects: { id: string; subject: string; className: string; section: string }[];
  classTeacherOf: { id: string; className: string; section: string; students: number }[];
};

export type AccountsDashboard = { students: number };

export type StudentDashboard = {
  studentNo: string;
  className: string | null;
  section: string | null;
  roll: number | null;
  academicYear: string | null;
  guardian: string | null;
};

export type GuardianDashboard = {
  children: { id: string; name: string; className: string | null; section: string | null; roll: number | null }[];
};

export type DemoAccounts = {
  enabled: boolean;
  password: string | null;
  accounts: { username: string; role: AppRole; label: string; note: string }[];
};
