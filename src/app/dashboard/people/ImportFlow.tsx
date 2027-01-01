"use client";

// Class-list import: pick a CSV → check every row on the server → enrol all at once.
import { useState, useTransition } from "react";
import { useLang, useT } from "@/components/prefs/I18nProvider";
import { num } from "@/lib/i18n";
import { parseCsv, rowsToStudents, STUDENT_TEMPLATE } from "@/lib/csv";
import { fill, type Credential, type ImportPreview, type SectionOption } from "@/lib/people";
import { commitImport, previewImport } from "./actions";
import { btnGhost, btnPrimary, Credentials, ErrorNote, inputCls, useErr } from "./forms";

export function ImportFlow({ sections }: { sections: SectionOption[] }) {
  const t = useT();
  const p = t.people;
  const lang = useLang();
  const err = useErr();
  const [pending, start] = useTransition();
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [unknown, setUnknown] = useState<string[]>([]);
  const [sectionId, setSectionId] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [error, setError] = useState<string>();
  const [note, setNote] = useState<string>();
  const [done, setDone] = useState<{ count: number; credentials: Credential[] } | null>(null);

  const template = () => {
    const url = URL.createObjectURL(new Blob([STUDENT_TEMPLATE], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "students-template.csv" }).click();
    URL.revokeObjectURL(url);
  };

  const onFile = async (file: File | undefined) => {
    setPreview(null);
    setDone(null);
    setError(undefined);
    setNote(undefined);
    if (!file) return setRows([]);
    const { items, unknown } = rowsToStudents(parseCsv(await file.text()));
    setUnknown(unknown);
    setRows(items as Record<string, string>[]);
    if (!items.length) setNote(p.emptyFile);
    else if (items.length > 500) setNote(p.tooMany);
  };

  const check = () =>
    start(async () => {
      setError(undefined);
      const r = await previewImport(rows, sectionId);
      if ("error" in r) return setError(r.error);
      setPreview(r);
    });

  const save = () =>
    start(async () => {
      setError(undefined);
      const r = await commitImport(rows, sectionId);
      if ("error" in r) {
        setError(r.error);
        if (r.rows) setPreview({ valid: r.rows.filter((x) => !x.errors.length).length, invalid: r.rows.filter((x) => x.errors.length).length, rows: r.rows });
        return;
      }
      setDone({ count: r.created.length, credentials: r.credentials });
      setPreview(null);
      setRows([]);
    });

  const ready = rows.length > 0 && rows.length <= 500;
  return (
    <div className="space-y-4">
      <section className="rounded-xl border bg-surface p-5 shadow-sm">
        <p className="text-sm text-ink-soft">{p.step1}</p>
        <button type="button" onClick={template} className={`${btnGhost} mt-2`}>⬇ {p.template}</button>
        <p className="mt-5 text-sm text-ink-soft">{p.step2}</p>
        <div className="mt-2 grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink-soft">{p.file}</span>
            <input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0])} className={inputCls} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink-soft">{p.defaultSection}</span>
            <select value={sectionId} onChange={(e) => { setSectionId(e.target.value); setPreview(null); }} className={inputCls}>
              <option value="">{p.none_}</option>
              {sections.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>
        </div>
        {unknown.length > 0 && <p className="mt-3 text-xs text-accent-text">{p.unknownCols} {unknown.join(", ")}</p>}
        {note && <p className="mt-3 text-sm text-accent-text">{note}</p>}
        <button type="button" disabled={!ready || pending} onClick={check} className={`${btnPrimary} mt-4`}>
          {p.check} {ready ? `(${num(lang, rows.length)})` : ""}
        </button>
      </section>

      <ErrorNote code={error} />

      {preview && (
        <section aria-label={p.check} className="rounded-xl border bg-surface p-5 shadow-sm">
          <p className="font-medium text-ink" role="status">{fill(p.summary, { v: num(lang, preview.valid), i: num(lang, preview.invalid) })}</p>
          <div className="mt-3 max-h-[28rem] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface text-left text-muted">
                <tr><th className="py-1 pr-2">{p.line}</th><th className="pr-2">{p.colName}</th><th className="pr-2">{p.colClass}</th><th className="pr-2">{p.colRoll}</th><th /></tr>
              </thead>
              <tbody>
                {preview.rows.map((r) => (
                  <tr key={r.line} className={`border-t ${r.errors.length ? "bg-red-50" : ""}`}>
                    <td className="py-1 pr-2 text-muted">{num(lang, r.line)}</td>
                    <td className="pr-2">{r.name || "—"}</td>
                    <td className="pr-2">{r.className ? `${r.className} · ${r.sectionName}` : "—"}</td>
                    <td className="pr-2">{r.roll ? num(lang, r.roll) : "—"}</td>
                    <td className={r.errors.length ? "text-red-700" : "text-green-700"}>
                      {r.errors.length ? r.errors.map(err).join(" · ") : `✓ ${p.ok}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {preview.invalid ? (
            <p className="mt-3 text-sm text-red-700">{p.fixFirst}</p>
          ) : (
            <button type="button" disabled={pending} onClick={save} className={`${btnPrimary} mt-4`}>
              {fill(p.importNow, { n: num(lang, preview.valid) })}
            </button>
          )}
        </section>
      )}

      {done && (
        <>
          <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">✓ {fill(p.created, { n: num(lang, done.count) })}</p>
          <Credentials items={done.credentials} />
        </>
      )}
    </div>
  );
}
