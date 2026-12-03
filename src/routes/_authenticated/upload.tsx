import { useRef, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { displayName } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  NOTES_BUCKET,
  SEMESTERS,
  SUBJECTS,
  formatFileSize,
  noteFormSchema,
  validateNoteFile,
} from "@/lib/notes";
import { notesQueryOptions } from "@/lib/notes-query";

export const Route = createFileRoute("/_authenticated/upload")({
  head: () => ({
    meta: [
      { title: "Upload Notes — Smart Student Notes" },
      { name: "description", content: "Share your study notes as a PDF with other students." },
      { property: "og:title", content: "Upload Notes — Smart Student Notes" },
      { property: "og:description", content: "Share your study notes as a PDF with other students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UploadPage,
});

type Errors = Partial<Record<"title" | "subject" | "semester" | "description" | "file", string>>;

function UploadPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [semester, setSemester] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const upload = useMutation({
    mutationFn: async (input: {
      title: string;
      subject: string;
      semester: number;
      description: string;
      file: File;
    }) => {
      const path = `${user.id}/${crypto.randomUUID()}.pdf`;
      const stored = await supabase.storage
        .from(NOTES_BUCKET)
        .upload(path, input.file, { contentType: "application/pdf" });
      if (stored.error) throw stored.error;

      const saved = await supabase.from("notes").insert({
        title: input.title,
        subject: input.subject,
        semester: input.semester,
        description: input.description,
        file_path: path,
        file_name: input.file.name,
        file_size: input.file.size,
        uploader_id: user.id,
        uploader_name: displayName(user),
      });
      if (saved.error) throw saved.error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: notesQueryOptions.queryKey });
      toast.success("Your notes are now in the library.");
      void navigate({ to: "/browse" });
    },
    onError: (error) => {
      console.error(error);
      toast.error("The upload didn't go through. Please try again.");
    },
  });

  function chooseFile(next: File | null) {
    setFile(next);
    setErrors((prev) => {
      const { file: _removed, ...rest } = prev;
      const message = next ? validateNoteFile(next) : null;
      return message ? { ...rest, file: message } : rest;
    });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    const parsed = noteFormSchema.safeParse({
      title,
      subject,
      semester: semester ? Number(semester) : undefined,
      description,
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === "title" || key === "subject" || key === "semester" || key === "description") &&
          !next[key]
        ) {
          next[key] = issue.message;
        }
      }
    }
    const fileMessage = file ? validateNoteFile(file) : "Attach the PDF of your notes.";
    if (fileMessage) next.file = fileMessage;
    setErrors(next);
    if (!parsed.success || !file || fileMessage) return;
    upload.mutate({ ...parsed.data, file });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Upload notes</h1>
      <p className="mt-2 text-muted-foreground">
        Sharing as <span className="font-medium text-foreground">{displayName(user)}</span>. Your
        name appears on the note.
      </p>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-6 space-y-5 rounded-xl border bg-card p-5 shadow-card sm:p-7"
      >
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="e.g. Unit 3 – Laplace Transforms"
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "title-error" : undefined}
            className="mt-1.5 h-10"
          />
          {errors.title && (
            <p id="title-error" className="mt-1.5 text-sm text-destructive">
              {errors.title}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger id="subject" className="mt-1.5 h-10" aria-invalid={!!errors.subject}>
                <SelectValue placeholder="Choose a subject" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.subject && <p className="mt-1.5 text-sm text-destructive">{errors.subject}</p>}
          </div>
          <div>
            <Label htmlFor="semester">Semester</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger id="semester" className="mt-1.5 h-10" aria-invalid={!!errors.semester}>
                <SelectValue placeholder="Choose a semester" />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    Semester {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.semester && (
              <p className="mt-1.5 text-sm text-destructive">{errors.semester}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={600}
            rows={4}
            placeholder="What topics do these notes cover?"
            className="mt-1.5"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Optional. {description.length}/600
          </p>
          {errors.description && (
            <p className="mt-1.5 text-sm text-destructive">{errors.description}</p>
          )}
        </div>

        <div>
          <Label htmlFor="file">PDF file</Label>
          <input
            ref={fileInput}
            id="file"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => chooseFile(e.target.files?.[0] ?? null)}
          />
          {file ? (
            <div className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border bg-primary-soft p-3">
              <FileText className="size-8 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove file"
                onClick={() => {
                  if (fileInput.current) fileInput.current.value = "";
                  chooseFile(null);
                }}
              >
                <X />
              </Button>
            </div>
          ) : (
            <label
              htmlFor="file"
              className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors hover:border-primary/50 hover:bg-primary-soft"
            >
              <UploadCloud className="size-8 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">Tap to choose a PDF</span>
              <span className="text-xs text-muted-foreground">PDF only, up to 20 MB</span>
            </label>
          )}
          {errors.file && <p className="mt-1.5 text-sm text-destructive">{errors.file}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={upload.isPending}>
          {upload.isPending ? (
            <>
              <Loader2 className="animate-spin" /> Uploading…
            </>
          ) : (
            <>
              <UploadCloud /> Upload notes
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
