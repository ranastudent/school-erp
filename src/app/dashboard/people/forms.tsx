"use client";

// Forms and row buttons for students and teachers, plus the one-time password sheet.
import { useActionState, useState, useTransition } from "react";
import { useT } from "@/components/prefs/I18nProvider";
import { toCsv } from "@/lib/csv";
import type { Credential, SectionOption, StudentRow } from "@/lib/people";
import { addStudent, addTeacher, resetPassword, setStudentActive, setTeacherActive, updateStudent, type FormState } from "./actions";

export const inputCls = "w-full rounded-md border px-3 py-2 text-sm";
export const btnPrimary = "rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50";
export const btnGhost = "rounded-md border px-3 py-1 text-xs hover:bg-subtle disabled:opacity-50";

export function useErr() {
  const t = useT();
  return (c?: string) => (c ? (t.people.errors[c] ?? t.people.errors.generic) : "");
}

export function ErrorNote({ code }: { code?: string }) {
  const err = useErr();
  if (!code) return null;
  return (
    <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {err(code)}
    </p>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink-soft">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

// ---- one-time passwords ----------------------------------------------------------------------
export function Credentials({ items, title }: { items: Credential[]; title?: string }) {
  const t = useT();
  const p = t.people;
  if (!items.length) return null;
  const rows = items.map((c) => [c.name, t.roles[c.role], c.username, c.password]);
  const head = [p.colName, p.role, p.username, p.password];
  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv([head, ...rows])], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `logins-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };
  const print = () => {
    const w = window.open("", "_blank", "width=800,height=600");
    if (!w) return;
    const cell = (s: string) => s.replace(/[&<>]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[ch]!);
    w.document.write(
      `<!doctype html><meta charset="utf-8"><title>${cell(p.credsTitle)}</title><style>body{font-family:system-ui,"Nirmala UI",sans-serif;padding:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:left}td:last-child{font-family:monospace;font-size:15px}</style><h2>${cell(p.credsTitle)}</h2><p>${cell(p.credsWarn)}</p><table><tr>${head.map((h) => `<th>${cell(h)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${cell(String(c))}</td>`).join("")}</tr>`).join("")}</table>`,
    );
    w.document.close();
    w.focus();
    w.print();
  };
  return (
    <section aria-label={p.credsTitle} className="mt-4 rounded-xl border border-accent bg-accent-soft p-4">
      <h3 className="font-semibold text-ink">{title ?? p.credsTitle}</h3>
      <p className="mt-1 text-sm text-accent-text">{p.credsWarn}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted">
            <tr>{head.map((h) => <th key={h} className="py-1 pr-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                <td className="py-1 pr-3">{r[0]}</td>
                <td className="pr-3">{r[1]}</td>
                <td className="pr-3 font-mono" data-testid="cred-username">{r[2]}</td>
                <td className="pr-3 font-mono" data-testid="cred-password">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={download} className={btnGhost}>⬇ {p.download}</button>
        <button type="button" onClick={print} className={btnGhost}>🖨 {p.print}</button>
      </div>
    </section>
  );
}

// ---- students ------------------------------------------------------------------------------
function StudentFields({ sections, s }: { sections: SectionOption[]; s?: StudentRow }) {
  const p = useT().people;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={p.name}>
          <input name="name" required minLength={2} maxLength={120} defaultValue={s?.name} className={inputCls} />
        </Field>
        <Field label={p.section}>
          <select name="sectionId" required defaultValue={s?.enrollment?.sectionId ?? ""} className={inputCls}>
            <option value="" disabled>{p.choose}</option>
            {sections.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </Field>
        <Field label={p.roll} hint={s ? undefined : p.rollHint}>
          <input name="roll" type="number" min={1} max={999} defaultValue={s?.enrollment?.roll} className={inputCls} />
        </Field>
        <Field label={p.dob}>
          <input name="dob" type="date" defaultValue={s?.dob?.slice(0, 10)} className={inputCls} />
        </Field>
        <Field label={p.gender}>
          <select name="gender" defaultValue={s?.gender ?? ""} className={inputCls}>
            <option value="">—</option>
            <option value="Male">{p.male}</option>
            <option value="Female">{p.female}</option>
            <option value="Other">{p.other}</option>
          </select>
        </Field>
        <Field label={`${p.phone} (${p.optional})`}>
          <input name="phone" inputMode="tel" defaultValue={s?.phone ?? ""} className={inputCls} />
        </Field>
        <div className="md:col-span-2">
          <Field label={`${p.address} (${p.optional})`}>
            <input name="address" maxLength={300} defaultValue={s?.address ?? ""} className={inputCls} />
          </Field>
        </div>
      </div>
      <fieldset className="mt-5 rounded-lg border p-4">
        <legend className="px-1 text-sm font-semibold text-ink">{p.guardian}</legend>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label={p.guardianName}>
            <input name="guardianName" maxLength={120} defaultValue={s?.guardian?.name ?? ""} className={inputCls} />
          </Field>
          <Field label={p.guardianPhone}>
            <input name="guardianPhone" inputMode="tel" defaultValue={s?.guardian?.phone ?? ""} className={inputCls} />
          </Field>
          <Field label={p.relation}>
            <input name="relation" maxLength={40} defaultValue={s?.guardian?.relation ?? ""} placeholder="পিতা / মাতা / Father" className={inputCls} />
          </Field>
        </div>
      </fieldset>
    </>
  );
}

export function AddStudentForm({ sections }: { sections: SectionOption[] }) {
  const p = useT().people;
  const [state, action, pending] = useActionState<FormState, FormData>(addStudent, {});
  return (
    <div>
      <form action={action} aria-label={p.addTitle} className="rounded-xl border bg-surface p-5 shadow-sm">
        <StudentFields sections={sections} />
        <div className="mt-5 flex items-center gap-3">
          <button disabled={pending} className={btnPrimary}>{p.enrol}</button>
          {state.ok && state.message && <span role="status" className="text-sm text-green-700">✓ {state.message}</span>}
        </div>
        <div className="mt-3"><ErrorNote code={state.error} /></div>
      </form>
      {state.credentials && <Credentials items={state.credentials} />}
    </div>
  );
}

export function EditStudentForm({ sections, s }: { sections: SectionOption[]; s: StudentRow }) {
  const p = useT().people;
  const [state, action, pending] = useActionState<FormState, FormData>(updateStudent.bind(null, s.id), {});
  return (
    <div>
      <form action={action} aria-label={p.editTitle} className="rounded-xl border bg-surface p-5 shadow-sm">
        <StudentFields sections={sections} s={s} />
        <div className="mt-5 flex items-center gap-3">
          <button disabled={pending} className={btnPrimary}>{p.save}</button>
          {state.ok && <span role="status" className="text-sm text-green-700">✓ {p.saved}</span>}
        </div>
        <div className="mt-3"><ErrorNote code={state.error} /></div>
      </form>
      {state.credentials && state.credentials.length > 0 && <Credentials items={state.credentials} />}
    </div>
  );
}

/** New password / deactivate buttons for one account, with the result shown under the table row. */
export function AccountActions({ kind, id, userId, isActive, name }: { kind: "student" | "teacher"; id: string; userId: string; isActive: boolean; name: string }) {
  const p = useT().people;
  const err = useErr();
  const [pending, start] = useTransition();
  const [creds, setCreds] = useState<Credential[] | null>(null);
  const [error, setError] = useState<string>();
  const setActive = kind === "student" ? setStudentActive : setTeacherActive;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-1">
        {isActive && (
          <button
            type="button"
            disabled={pending}
            className={btnGhost}
            aria-label={`${p.resetPwd}: ${name}`}
            onClick={() => start(async () => {
              const r = await resetPassword(userId);
              setError(r.error);
              setCreds(r.credentials ?? null);
            })}
          >
            🔑 {p.resetPwd}
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          className={btnGhost}
          aria-label={`${isActive ? p.deactivate : p.activate}: ${name}`}
          onClick={() => start(async () => setError((await setActive(id, !isActive)).error))}
        >
          {isActive ? p.deactivate : p.activate}
        </button>
      </div>
      {error && <span role="alert" className="text-xs text-red-700">{err(error)}</span>}
      {creds && (
        <span className="rounded bg-accent-soft px-2 py-1 text-xs text-ink" role="status">
          {p.username}: <b className="font-mono">{creds[0].username}</b> · {p.password}: <b className="font-mono" data-testid="cred-password">{creds[0].password}</b>
        </span>
      )}
    </div>
  );
}

// ---- teachers ------------------------------------------------------------------------------
export function AddTeacherForm() {
  const p = useT().people;
  const [state, action, pending] = useActionState<FormState, FormData>(addTeacher, {});
  return (
    <div>
      <form action={action} aria-label={p.addTeacher} className="grid gap-4 md:grid-cols-3">
        <Field label={p.name}><input name="name" required minLength={2} maxLength={120} className={inputCls} /></Field>
        <Field label={p.designation}><input name="designation" required maxLength={80} placeholder="সহকারী শিক্ষক" className={inputCls} /></Field>
        <Field label={p.qualification}><input name="qualification" required maxLength={120} placeholder="বিএসসি (গণিত)" className={inputCls} /></Field>
        <Field label={p.experience}><input name="experienceYrs" type="number" min={0} max={60} defaultValue={0} className={inputCls} /></Field>
        <Field label={`${p.phone} (${p.optional})`}><input name="phone" inputMode="tel" className={inputCls} /></Field>
        <Field label={`${p.email} (${p.optional})`}><input name="email" type="email" className={inputCls} /></Field>
        <label className="flex items-center gap-2 text-sm md:col-span-3">
          <input type="checkbox" name="showOnWebsite" defaultChecked /> {p.showOnWebsite}
        </label>
        <div className="flex items-center gap-3 md:col-span-3">
          <button disabled={pending} className={btnPrimary}>{p.add}</button>
          {state.ok && state.message && <span role="status" className="text-sm text-green-700">✓ {state.message}</span>}
        </div>
        <div className="md:col-span-3"><ErrorNote code={state.error} /></div>
      </form>
      {state.credentials && <Credentials items={state.credentials} />}
    </div>
  );
}
