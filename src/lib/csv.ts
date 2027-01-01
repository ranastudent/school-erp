// CSV in and out for class lists and one-time passwords. Safe on server and client.
// Excel saves "CSV UTF-8" with a BOM and CRLF; both are handled. Headers may be English or Bangla.

/** RFC 4180-ish: commas (or semicolons/tabs, guessed from the header), "quoted, fields", "" escapes. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const sep = [",", ";", "\t"].reduce((a, b) => (firstLine.split(b).length > firstLine.split(a).length ? b : a), ",");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export const STUDENT_FIELDS = [
  "name",
  "class",
  "section",
  "roll",
  "dob",
  "gender",
  "phone",
  "address",
  "guardianName",
  "guardianPhone",
  "guardianRelation",
] as const;
export type StudentField = (typeof STUDENT_FIELDS)[number];

const norm = (s: string) => s.toLowerCase().replace(/[\s_\-.'’()]/g, "");
const ALIASES: Record<StudentField, string[]> = {
  name: ["name", "studentname", "নাম", "শিক্ষার্থীরনাম"],
  class: ["class", "classname", "শ্রেণি", "শ্রেণী", "ক্লাস"],
  section: ["section", "শাখা", "সেকশন"],
  roll: ["roll", "rollno", "রোল", "রোলনং", "রোলনম্বর"],
  dob: ["dob", "dateofbirth", "birthdate", "জন্মতারিখ"],
  gender: ["gender", "sex", "লিঙ্গ"],
  phone: ["phone", "mobile", "studentphone", "ফোন", "মোবাইল"],
  address: ["address", "ঠিকানা"],
  guardianName: ["guardianname", "guardian", "parentname", "fathername", "অভিভাবকেরনাম", "অভিভাবক"],
  guardianPhone: ["guardianphone", "guardianmobile", "parentphone", "অভিভাবকেরফোন", "অভিভাবকেরমোবাইল"],
  guardianRelation: ["guardianrelation", "relation", "সম্পর্ক"],
};

/** First row = headers. Returns objects keyed by field, plus headers we could not place. */
export function rowsToStudents(rows: string[][]): { items: Partial<Record<StudentField, string>>[]; unknown: string[] } {
  const [head = [], ...body] = rows;
  const map = head.map((h) => STUDENT_FIELDS.find((f) => ALIASES[f].includes(norm(h))) ?? null);
  const unknown = head.filter((h, i) => !map[i] && h.trim());
  const items = body.map((r) => {
    const o: Partial<Record<StudentField, string>> = {};
    map.forEach((f, i) => {
      const v = (r[i] ?? "").trim();
      if (f && v) o[f] = v;
    });
    return o;
  });
  return { items, unknown };
}

const esc = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
/** CSV text with a BOM so Excel shows Bangla correctly. */
export function toCsv(rows: unknown[][]): string {
  return "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n";
}

export const STUDENT_TEMPLATE = toCsv([
  [...STUDENT_FIELDS],
  ["রাফি হাসান", "Class 8", "A", "", "2014-03-15", "ছেলে", "", "মিরপুর, ঢাকা", "হাসান আলী", "01711000000", "পিতা"],
  ["Nusrat Jahan", "8", "A", "12", "2014-07-02", "female", "", "", "Jahan Ara", "01811000000", "Mother"],
]);
