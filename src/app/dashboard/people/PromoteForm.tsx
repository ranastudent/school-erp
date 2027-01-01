"use client";

// Year-end promotion: choose a section, untick anyone staying behind, pick the new year's section.
import { useState, useTransition } from "react";
import { useLang, useT } from "@/components/prefs/I18nProvider";
import { num } from "@/lib/i18n";
import { fill, type RosterStudent, type SectionOption, type Year } from "@/lib/people";
import { loadRoster, promote } from "./actions";
import { btnGhost, btnPrimary, ErrorNote, inputCls } from "./forms";

export function PromoteForm({ sections, years }: { sections: SectionOption[]; years: Year[] }) {
  const p = useT().people;
  const lang = useLang();
  const [pending, start] = useTransition();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [year, setYear] = useState(years[0]?.id ?? "");
  const [roster, setRoster] = useState<RosterStudent[] | null>(null);
  const [keep, setKeep] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<string>();

  if (!years.length) return <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">{p.noNextYear}</p>;

  const show = () =>
    start(async () => {
      setError(undefined);
      setResult(undefined);
      const r = await loadRoster(from);
      if ("error" in r) return setError(r.error);
      setRoster(r);
      setKeep(new Set(r.map((s) => s.studentId)));
    });
  const run = () =>
    start(async () => {
      setError(undefined);
      const exclude = (roster ?? []).filter((s) => !keep.has(s.studentId)).map((s) => s.studentId);
      const r = await promote({ fromSectionId: from, toSectionId: to, toYearId: year, exclude });
      if ("error" in r) return setError(r.error);
      setResult(fill(p.promoted, { p: num(lang, r.promoted), s: num(lang, r.skipped) }));
    });

  const toggle = (id: string) =>
    setKeep((k) => {
      const n = new Set(k);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="space-y-4 rounded-xl border bg-surface p-5 shadow-sm">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">{p.fromSection}</span>
          <select value={from} onChange={(e) => { setFrom(e.target.value); setRoster(null); }} className={inputCls}>
            <option value="">{p.choose}</option>
            {sections.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">{p.toYear}</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} className={inputCls}>
            {years.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">{p.toSection}</span>
          <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls}>
            <option value="">{p.choose}</option>
            {sections.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>
      </div>
      <button type="button" disabled={!from || pending} onClick={show} className={btnGhost}>{p.showStudents}</button>

      {roster && (
        <ul className="grid gap-1 sm:grid-cols-2 md:grid-cols-3">
          {roster.map((s) => (
            <li key={s.studentId}>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={keep.has(s.studentId)} onChange={() => toggle(s.studentId)} />
                <span className="text-muted">{num(lang, s.roll)}.</span> {s.name}
              </label>
            </li>
          ))}
        </ul>
      )}
      {roster && (
        <button type="button" disabled={!to || !year || !keep.size || pending} onClick={run} className={btnPrimary}>
          {fill(p.promoteBtn, { n: num(lang, keep.size) })}
        </button>
      )}
      <ErrorNote code={error} />
      {result && <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">✓ {result}</p>}
    </div>
  );
}
