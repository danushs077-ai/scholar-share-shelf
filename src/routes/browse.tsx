import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, SearchX, X } from "lucide-react";
import { NoteCard } from "@/components/note-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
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
import { cn } from "@/lib/utils";
import { SEMESTERS, SUBJECTS, filterNotes, isSubject } from "@/lib/notes";
import { notesQueryOptions } from "@/lib/notes-query";

interface BrowseSearch {
  q?: string;
  subject?: string;
  semester?: number;
}

// Keeps only the filters that are set, so the address stays clean.
function toSearch(q: string, subject: string, semester: number): BrowseSearch {
  return {
    ...(q ? { q } : {}),
    ...(subject ? { subject } : {}),
    ...(semester ? { semester } : {}),
  };
}

const DESCRIPTION =
  "Search the notes library by title or subject and filter by subject and semester. Download any note as a PDF.";

export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): BrowseSearch => {
    const q = s["q"];
    const subject = s["subject"];
    const semester = Number(s["semester"]);
    return toSearch(
      typeof q === "string" ? q.slice(0, 100) : "",
      typeof subject === "string" && isSubject(subject) ? subject : "",
      Number.isInteger(semester) && semester >= 1 && semester <= 8 ? semester : 0,
    );
  },
  head: () => ({
    meta: [
      { title: "Browse Notes — Smart Student Notes" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Browse Notes — Smart Student Notes" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(notesQueryOptions),
  component: BrowsePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function BrowsePage() {
  const { data: notes } = useSuspenseQuery(notesQueryOptions);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const subject = search.subject ?? "";
  const semester = search.semester ?? 0;
  const q = search.q ?? "";
  const results = filterNotes(notes, { q, subject, semester });
  const filtered = q.trim() !== "" || subject !== "" || semester !== 0;

  const update = (next: { q?: string; subject?: string; semester?: number }) =>
    void navigate({
      to: ".",
      search: toSearch(next.q ?? q, next.subject ?? subject, next.semester ?? semester),
      replace: true,
    });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Notes library</h1>
      <p className="mt-2 text-muted-foreground">
        Search by title or subject, then narrow down by subject and semester.
      </p>

      <div className="mt-6 rounded-xl border bg-card p-4 shadow-card sm:p-5">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <div>
            <Label htmlFor="note-search">Search</Label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="note-search"
                type="search"
                value={q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search by title or subject"
                className="h-10 pl-9"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="semester-filter">Semester</Label>
            <Select
              value={String(semester)}
              onValueChange={(value) => update({ semester: Number(value) })}
            >
              <SelectTrigger id="semester-filter" className="mt-1.5 h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">All semesters</SelectItem>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    Semester {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4">
          <p id="subject-filter-label" className="text-sm font-medium">
            Subject
          </p>
          <div
            role="group"
            aria-labelledby="subject-filter-label"
            className="mt-2 flex flex-wrap gap-2"
          >
            {["", ...SUBJECTS].map((value) => {
              const active = subject === value;
              return (
                <button
                  key={value || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ subject: value })}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {value || "All subjects"}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <p className="min-w-0 text-sm text-muted-foreground" aria-live="polite" data-testid="result-count">
          {results.length} {results.length === 1 ? "note" : "notes"}
          {filtered ? " found" : " in the library"}
        </p>
        {filtered && (
          <Button asChild variant="ghost" size="sm" className="shrink-0">
            <Link to="/browse" search={{}} replace>
              <X /> Clear filters
            </Link>
          </Button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed bg-card px-6 py-16 text-center">
          <SearchX className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold">No notes match your search</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different word, or clear the filters. You can also upload the notes you have.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline">
              <Link to="/browse" search={{}} replace>
                Clear filters
              </Link>
            </Button>
            <Button asChild>
              <Link to="/upload">Upload notes</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
