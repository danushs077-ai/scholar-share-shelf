import { useState } from "react";
import { CalendarDays, Download, Eye, FileText, Loader2, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SubjectIcon } from "@/components/subject-icon";
import { downloadNote, viewNote } from "@/lib/note-files";
import { formatFileSize, formatNoteDate, isSampleNote, type Note } from "@/lib/notes";

export function NoteCard({ note }: { note: Note }) {
  const [busy, setBusy] = useState<"view" | "download" | null>(null);

  async function run(kind: "view" | "download") {
    setBusy(kind);
    try {
      await (kind === "view" ? viewNote(note) : downloadNote(note));
    } finally {
      setBusy(null);
    }
  }

  return (
    <article
      data-testid="note-card"
      className="group flex h-full flex-col rounded-xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elegant"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <SubjectIcon subject={note.subject} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-base leading-snug font-semibold text-card-foreground">{note.title}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge variant="secondary">{note.subject}</Badge>
            <Badge variant="outline">Semester {note.semester}</Badge>
            {isSampleNote(note) && (
              <Badge variant="outline" className="border-dashed text-muted-foreground">
                Sample
              </Badge>
            )}
          </div>
        </div>
      </div>

      {note.description && (
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {note.description}
        </p>
      )}

      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <UserRound className="size-3.5" aria-hidden="true" />
          <dt className="sr-only">Uploaded by</dt>
          <dd>{note.uploader_name}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          <dt className="sr-only">Uploaded on</dt>
          <dd>{formatNoteDate(note.created_at)}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <FileText className="size-3.5" aria-hidden="true" />
          <dt className="sr-only">File</dt>
          <dd>{formatFileSize(note.file_size)}</dd>
        </div>
      </dl>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={busy !== null}
          onClick={() => run("view")}
          aria-label={`View ${note.title}`}
        >
          {busy === "view" ? <Loader2 className="animate-spin" /> : <Eye />}
          View
        </Button>
        <Button
          type="button"
          disabled={busy !== null}
          onClick={() => run("download")}
          aria-label={`Download ${note.title}`}
        >
          {busy === "download" ? <Loader2 className="animate-spin" /> : <Download />}
          Download
        </Button>
      </div>
    </article>
  );
}
