// Types for the people-management API (/api/people) and small helpers. Safe anywhere.

export type Credential = { role: "STUDENT" | "GUARDIAN" | "TEACHER" | "ACCOUNTANT"; name: string; username: string; password: string };

export type SectionOption = { id: string; label: string };
export type ClassesResponse = {
  classes: { id: string; name: string; level: number; sections: { id: string; name: string; classTeacher: { id: string; name: string } | null }[] }[];
};
export const sectionOptions = (c: ClassesResponse): SectionOption[] =>
  c.classes.flatMap((k) => k.sections.map((s) => ({ id: s.id, label: `${k.name} · ${s.name}` })));

export type StudentRow = {
  id: string;
  userId: string;
  studentNo: string;
  name: string;
  username: string;
  phone: string | null;
  isActive: boolean;
  pendingFirstLogin: boolean;
  dob: string | null;
  gender: string | null;
  address: string | null;
  enrollment: { sectionId: string; className: string; sectionName: string; roll: number } | null;
  guardian: { id: string; name: string; phone: string | null; relation: string; username: string } | null;
};
export type StudentsResponse = { items: StudentRow[]; total: number; page: number; pageSize: number; year: { id: string; name: string } };

export type TeacherRow = {
  id: string;
  userId: string;
  name: string;
  username: string;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  pendingFirstLogin: boolean;
  designation: string;
  qualification: string;
  experienceYrs: number;
  showOnWebsite: boolean;
  classTeacherOf: string[];
  subjectCount: number;
};

export type ImportRowReport = { line: number; name: string; className: string | null; sectionName: string | null; roll: number | null; errors: string[] };
export type ImportPreview = { valid: number; invalid: number; rows: ImportRowReport[] };
export type CreatedStudent = { id: string; studentNo: string; name: string; className: string; sectionName: string; roll: number };

export type Year = { id: string; name: string; startsOn: string; endsOn: string; isCurrent: boolean };
export type RosterStudent = { studentId: string; studentNo: string; name: string; roll: number };

/** "{n} students" → "3 students". */
export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
