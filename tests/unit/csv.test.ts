import { describe, expect, it } from "vitest";
import { parseCsv, rowsToStudents, STUDENT_TEMPLATE, toCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("handles BOM, CRLF, quotes and blank lines", () => {
    const text = '\uFEFFname,address\r\n"Rahim, Jr.","line ""one"""\r\n\r\nKarim,\r\n';
    expect(parseCsv(text)).toEqual([
      ["name", "address"],
      ["Rahim, Jr.", 'line "one"'],
      ["Karim", ""],
    ]);
  });
  it("guesses semicolon and tab separators", () => {
    expect(parseCsv("a;b\n1;2")).toEqual([["a", "b"], ["1", "2"]]);
    expect(parseCsv("a\tb\n1\t2")).toEqual([["a", "b"], ["1", "2"]]);
  });
});

describe("rowsToStudents", () => {
  it("maps English and Bangla headers and reports unknown ones", () => {
    const { items, unknown } = rowsToStudents([
      ["নাম", "শ্রেণি", "শাখা", "রোল", "অভিভাবকের ফোন", "Favourite colour"],
      ["রাফি", "8", "A", "", "01711000000", "blue"],
    ]);
    expect(items).toEqual([{ name: "রাফি", class: "8", section: "A", guardianPhone: "01711000000" }]);
    expect(unknown).toEqual(["Favourite colour"]);
  });
  it("reads its own template back", () => {
    const { items, unknown } = rowsToStudents(parseCsv(STUDENT_TEMPLATE));
    expect(unknown).toEqual([]);
    expect(items).toHaveLength(2);
    expect(items[1]).toMatchObject({ name: "Nusrat Jahan", class: "8", roll: "12", guardianRelation: "Mother" });
  });
});

describe("toCsv", () => {
  it("round-trips awkward values", () => {
    const rows = [["a,b", 'say "hi"', "x\ny", 5]];
    expect(parseCsv(toCsv(rows))).toEqual([["a,b", 'say "hi"', "x\ny", "5"]]);
  });
});
