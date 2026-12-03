import { z } from "zod";

export const SUBJECTS = ["C Programming", "Mathematics", "Physics", "Chemistry", "English"] as const;
export type Subject = (typeof SUBJECTS)[number];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const NOTES_BUCKET = "notes";

export interface Note {
  id: string;
  title: string;
  subject: string;
  semester: number;
  description: string;
  file_path: string;
  file_name: string;
  file_size: number;
  uploader_name: string;
  created_at: string;
}

export interface NoteFilters {
  /** Search text matched against title and subject; empty matches everything. */
  q: string;
  /** Exact subject, or "" for all subjects. */
  subject: string;
  /** Semester 1-8, or 0 for all semesters. */
  semester: number;
}

export function isSubject(value: string): value is Subject {
  return (SUBJECTS as readonly string[]).includes(value);
}

export function filterNotes(notes: readonly Note[], filters: NoteFilters): Note[] {
  const q = filters.q.trim().toLowerCase();
  return notes.filter((note) => {
    if (filters.subject && note.subject !== filters.subject) return false;
    if (filters.semester && note.semester !== filters.semester) return false;
    if (!q) return true;
    return note.title.toLowerCase().includes(q) || note.subject.toLowerCase().includes(q);
  });
}

/** Returns a message when the file cannot be uploaded, or null when it is fine. */
export function validateNoteFile(file: { name: string; type: string; size: number }): string | null {
  if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
    return "Only PDF files can be uploaded.";
  }
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_FILE_BYTES) return "The PDF must be 20 MB or smaller.";
  return null;
}

export const noteFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Give the note a title of at least 3 characters.")
    .max(120, "Keep the title under 120 characters."),
  subject: z.enum(SUBJECTS, { message: "Choose a subject." }),
  semester: z
    .number({ message: "Choose a semester." })
    .int()
    .min(1, "Choose a semester.")
    .max(8, "Choose a semester."),
  description: z.string().trim().max(600, "Keep the description under 600 characters."),
});

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "PDF";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatNoteDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function isSampleNote(note: Pick<Note, "file_path">): boolean {
  return note.file_path.startsWith("samples/");
}
