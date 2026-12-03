import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, GraduationCap, Layers, Search, Upload } from "lucide-react";
import { NoteCard } from "@/components/note-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { SubjectIcon } from "@/components/subject-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SEMESTERS, SUBJECTS } from "@/lib/notes";
import { notesQueryOptions } from "@/lib/notes-query";

const DESCRIPTION =
  "Find and share college study notes for C Programming, Mathematics, Physics, Chemistry and English, from Semester 1 to 8.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Student Notes — Share and find college study notes" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Smart Student Notes — Share and find college study notes" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(notesQueryOptions),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const { data: notes } = useSuspenseQuery(notesQueryOptions);
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const subjectsWithNotes = new Set(notes.map((n) => n.subject)).size;
  const semestersWithNotes = new Set(notes.map((n) => n.semester)).size;
  const recent = notes.slice(0, 6);

  const stats = [
    { label: "Total notes", value: notes.length, hint: "Ready to download", icon: BookOpen },
    {
      label: "Subjects",
      value: subjectsWithNotes,
      hint: `of ${SUBJECTS.length} subjects covered`,
      icon: Layers,
    },
    {
      label: "Semesters",
      value: semestersWithNotes,
      hint: `of ${SEMESTERS.length} semesters covered`,
      icon: GraduationCap,
    },
  ];

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const text = q.trim();
    void navigate({ to: "/browse", search: text ? { q: text } : {} });
  }

  return (
    <div>
      <section className="bg-hero text-hero-foreground">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-hero-foreground/25 bg-hero-foreground/10 px-3 py-1 text-xs font-medium">
            <GraduationCap className="size-3.5" aria-hidden="true" />
            Notes by students, for students
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            Study smarter with notes shared by your classmates
          </h1>
          <p className="mt-4 max-w-2xl text-base text-hero-foreground/85 sm:text-lg">
            Search by title or subject, filter by semester, and download the PDF in one tap. Got
            good notes? Upload them and help the next batch.
          </p>

          <form
            onSubmit={onSearch}
            role="search"
            className="mt-8 flex max-w-xl flex-col gap-2 rounded-xl bg-card p-2 shadow-elegant sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search notes"
                placeholder="Search notes, e.g. Laplace or Physics"
                className="h-11 border-0 pl-9 text-foreground shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit" size="lg" className="h-11">
              Search notes
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              asChild
              variant="outline"
              className="border-hero-foreground/40 bg-transparent text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground"
            >
              <Link to="/browse">
                Browse all notes <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-hero-foreground/40 bg-transparent text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground"
            >
              <Link to="/upload">
                <Upload /> Upload notes
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section aria-label="Library overview" className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <dl className="grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-card"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <s.icon className="size-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-sm font-medium text-muted-foreground">{s.label}</dt>
                <dd className="text-3xl font-extrabold tracking-tight" data-testid={`stat-${s.label}`}>
                  {s.value}
                </dd>
                <p className="text-xs text-muted-foreground">{s.hint}</p>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight">Browse by subject</h2>
        <p className="mt-1 text-sm text-muted-foreground">Jump straight to the subject you need.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SUBJECTS.map((subject) => {
            const count = notes.filter((n) => n.subject === subject).length;
            return (
              <Link
                key={subject}
                to="/browse"
                search={{ subject }}
                className="group rounded-xl border bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <SubjectIcon subject={subject} className="size-5" />
                </span>
                <p className="mt-3 text-sm font-semibold">{subject}</p>
                <p className="text-xs text-muted-foreground">
                  {count} {count === 1 ? "note" : "notes"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight">Recently uploaded</h2>
            <p className="mt-1 text-sm text-muted-foreground">The newest notes in the library.</p>
          </div>
          <Button asChild variant="ghost" className="shrink-0 text-primary">
            <Link to="/browse">
              View all <ArrowRight />
            </Link>
          </Button>
        </div>
        {recent.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
            No notes yet. Be the first to upload one.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="bg-hero flex flex-col items-start gap-5 rounded-2xl p-8 text-hero-foreground shadow-elegant sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight">Have notes worth sharing?</h2>
            <p className="mt-2 max-w-xl text-sm text-hero-foreground/85">
              Sign in, add a title, subject and semester, and attach your PDF. It takes under a
              minute.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary" className="shrink-0">
            <Link to="/upload">
              <Upload /> Upload your notes
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
