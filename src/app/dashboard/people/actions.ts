"use server";

// Server actions for students, guardians and teachers. The API checks permissions again;
// error codes come back as-is and the UI turns them into words.
import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import { getToken, requireRole } from "@/lib/auth";
import type { CreatedStudent, Credential, ImportPreview, ImportRowReport, RosterStudent } from "@/lib/people";

export type FormState = { ok?: boolean; error?: string; credentials?: Credential[]; message?: string };

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  await requireRole("SUPER_ADMIN", "HEADMASTER");
  return api<T>(path, { method, body, token: await getToken() });
}
const code = (e: unknown) => (e instanceof ApiError ? e.code : "generic");
const txt = (form: FormData, k: string) => String(form.get(k) ?? "").trim();
const opt = (form: FormData, k: string) => txt(form, k) || undefined;
const int = (form: FormData, k: string) => (txt(form, k) ? Number(txt(form, k)) : undefined);
const done = () => revalidatePath("/dashboard/people", "layout");

// ---- students --------------------------------------------------------------------------
export async function addStudent(_prev: FormState, form: FormData): Promise<FormState> {
  const guardianPhone = opt(form, "guardianPhone");
  if (opt(form, "guardianName") && !guardianPhone) return { error: "guardian_phone_required" };
  try {
    const r = await call<{ student: CreatedStudent; credentials: Credential[] }>("/api/people/students", "POST", {
      name: txt(form, "name"),
      sectionId: txt(form, "sectionId"),
      roll: int(form, "roll"),
      dob: opt(form, "dob"),
      gender: opt(form, "gender"),
      phone: opt(form, "phone"),
      address: opt(form, "address"),
      guardian: guardianPhone ? { name: opt(form, "guardianName"), phone: guardianPhone, relation: opt(form, "relation") } : undefined,
    });
    done();
    const s = r.student;
    return { ok: true, credentials: r.credentials, message: `${s.name} · ${s.studentNo} · ${s.className} ${s.sectionName} · ${s.roll}` };
  } catch (e) {
    return { error: code(e) };
  }
}

export async function updateStudent(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  const guardianPhone = opt(form, "guardianPhone");
  try {
    const r = await call<{ credentials: Credential[] }>(`/api/people/students/${encodeURIComponent(id)}`, "PATCH", {
      name: txt(form, "name"),
      sectionId: opt(form, "sectionId"),
      roll: int(form, "roll"),
      dob: opt(form, "dob") ?? null,
      gender: opt(form, "gender") ?? null,
      phone: opt(form, "phone") ?? null,
      address: opt(form, "address") ?? null,
      guardian: guardianPhone ? { name: opt(form, "guardianName"), phone: guardianPhone, relation: opt(form, "relation") } : undefined,
    });
    done();
    return { ok: true, credentials: r.credentials };
  } catch (e) {
    return { error: code(e) };
  }
}

export async function setStudentActive(id: string, isActive: boolean): Promise<{ error?: string }> {
  try {
    await call(`/api/people/students/${encodeURIComponent(id)}`, "PATCH", { isActive });
    done();
    return {};
  } catch (e) {
    return { error: code(e) };
  }
}

export async function resetPassword(userId: string): Promise<{ credentials?: Credential[]; error?: string }> {
  try {
    const r = await call<{ credentials: Credential[] }>(`/api/people/users/${encodeURIComponent(userId)}/reset-password`, "POST");
    done();
    return { credentials: r.credentials };
  } catch (e) {
    return { error: code(e) };
  }
}

// ---- import ------------------------------------------------------------------------------
type Rows = Record<string, string>[];

export async function previewImport(rows: Rows, sectionId?: string): Promise<ImportPreview | { error: string }> {
  try {
    return await call<ImportPreview>("/api/people/students/import/preview", "POST", { rows, sectionId: sectionId || undefined });
  } catch (e) {
    return { error: code(e) };
  }
}

export async function commitImport(
  rows: Rows,
  sectionId?: string,
): Promise<{ created: CreatedStudent[]; credentials: Credential[] } | { error: string; rows?: ImportRowReport[] }> {
  try {
    const r = await call<{ created: CreatedStudent[]; credentials: Credential[] }>("/api/people/students/import", "POST", { rows, sectionId: sectionId || undefined });
    done();
    return r;
  } catch (e) {
    return { error: code(e), rows: e instanceof ApiError ? (e.data.rows as ImportRowReport[] | undefined) : undefined };
  }
}

// ---- teachers ----------------------------------------------------------------------------
export async function addTeacher(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    const r = await call<{ teacher: { name: string; username: string }; credentials: Credential[] }>("/api/people/teachers", "POST", {
      name: txt(form, "name"),
      designation: txt(form, "designation"),
      qualification: txt(form, "qualification"),
      experienceYrs: int(form, "experienceYrs") ?? 0,
      phone: opt(form, "phone"),
      email: opt(form, "email"),
      showOnWebsite: form.get("showOnWebsite") === "on",
    });
    done();
    return { ok: true, credentials: r.credentials, message: `${r.teacher.name} · ${r.teacher.username}` };
  } catch (e) {
    return { error: code(e) };
  }
}

export async function setTeacherActive(id: string, isActive: boolean): Promise<{ error?: string }> {
  try {
    await call(`/api/people/teachers/${encodeURIComponent(id)}`, "PATCH", { isActive });
    done();
    return {};
  } catch (e) {
    return { error: code(e) };
  }
}

// ---- promotion ---------------------------------------------------------------------------
export async function loadRoster(sectionId: string): Promise<RosterStudent[] | { error: string }> {
  try {
    const r = await call<{ students: RosterStudent[] }>(`/api/academics/sections/${encodeURIComponent(sectionId)}/students`);
    return r.students;
  } catch (e) {
    return { error: code(e) };
  }
}

export async function promote(body: { fromSectionId: string; toSectionId: string; toYearId: string; exclude: string[] }): Promise<{ promoted: number; skipped: number } | { error: string }> {
  try {
    const r = await call<{ promoted: number; skipped: number }>("/api/people/promote", "POST", body);
    done();
    return r;
  } catch (e) {
    return { error: code(e) };
  }
}
