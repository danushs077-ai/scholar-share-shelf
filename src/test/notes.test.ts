import { describe, expect, it } from "vitest";
import { MAX_FILE_BYTES, filterNotes, validateNoteFile, type Note } from "@/lib/notes";

const note = (title: string, subject: string, semester: number): Note => ({
  id: title,
  title,
  subject,
  semester,
  description: "",
  file_path: "samples/x.pdf",
  file_name: "x.pdf",
  file_size: 1,
  uploader_name: "A",
  created_at: "2026-01-01T00:00:00Z",
});

const notes = [
  note("Pointers and Memory", "C Programming", 1),
  note("Laplace Transforms", "Mathematics", 3),
  note("Quantum Mechanics", "Physics", 2),
  note("Calculus", "Mathematics", 1),
];
const titles = (list: Note[]) => list.map((n) => n.title);

describe("filterNotes", () => {
  it("searches by title, ignoring case", () => {
    expect(titles(filterNotes(notes, { q: "laplace", subject: "", semester: 0 }))).toEqual([
      "Laplace Transforms",
    ]);
  });

  it("searches by subject", () => {
    expect(titles(filterNotes(notes, { q: "math", subject: "", semester: 0 }))).toEqual([
      "Laplace Transforms",
      "Calculus",
    ]);
  });

  it("filters by subject", () => {
    expect(titles(filterNotes(notes, { q: "", subject: "Physics", semester: 0 }))).toEqual([
      "Quantum Mechanics",
    ]);
  });

  it("filters by semester", () => {
    expect(titles(filterNotes(notes, { q: "", subject: "", semester: 1 }))).toEqual([
      "Pointers and Memory",
      "Calculus",
    ]);
  });

  it("combines search, subject and semester", () => {
    expect(
      titles(filterNotes(notes, { q: "calc", subject: "Mathematics", semester: 1 })),
    ).toEqual(["Calculus"]);
    expect(filterNotes(notes, { q: "calc", subject: "Physics", semester: 1 })).toEqual([]);
  });
});

describe("validateNoteFile", () => {
  it("accepts a PDF", () => {
    expect(validateNoteFile({ name: "unit1.pdf", type: "application/pdf", size: 5000 })).toBeNull();
  });

  it("rejects files that are not PDFs", () => {
    expect(validateNoteFile({ name: "unit1.docx", type: "application/msword", size: 5000 })).toBe(
      "Only PDF files can be uploaded.",
    );
  });

  it("rejects PDFs over 20 MB", () => {
    expect(
      validateNoteFile({ name: "big.pdf", type: "application/pdf", size: MAX_FILE_BYTES + 1 }),
    ).toBe("The PDF must be 20 MB or smaller.");
  });
});
