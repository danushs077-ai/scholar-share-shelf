import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, HeartHandshake, Search, ShieldCheck, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const DESCRIPTION =
  "Smart Student Notes is a shared library where college students upload, find and download study notes by subject and semester.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Smart Student Notes" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "About Us — Smart Student Notes" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const STEPS = [
  {
    icon: Search,
    title: "Find",
    text: "Search by title or subject and filter from Semester 1 to Semester 8.",
  },
  {
    icon: Download,
    title: "View or download",
    text: "Open any note in your browser or save the PDF. No account needed.",
  },
  {
    icon: Upload,
    title: "Share",
    text: "Sign in and upload your own notes so classmates and juniors can use them.",
  },
];

const VALUES = [
  {
    icon: Users,
    title: "Student to student",
    text: "Every note comes from a student who sat the same course.",
  },
  {
    icon: HeartHandshake,
    title: "Free to use",
    text: "Browsing, viewing and downloading are open to everyone.",
  },
  {
    icon: ShieldCheck,
    title: "Accountable uploads",
    text: "Only signed-in students can upload, and each note shows who shared it.",
  },
];

function AboutPage() {
  return (
    <div>
      <section className="bg-hero text-hero-foreground">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <h1 className="max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            Good notes shouldn't stay in one notebook
          </h1>
          <p className="mt-4 max-w-2xl text-base text-hero-foreground/85 sm:text-lg">
            Smart Student Notes is a shared library where college students upload, find and
            download study notes, organised by subject and semester.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-xl border bg-card p-6 shadow-card">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-primary">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight">What we stand for</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-xl border bg-card p-6 shadow-card">
              <span className="flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <value.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{value.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="rounded-2xl border bg-card p-8 shadow-card sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight">Sharing guidelines</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Upload notes you wrote yourself, or that you have permission to share.</li>
            <li>Do not upload textbooks, question papers under embargo or other copyrighted material.</li>
            <li>Use a clear title and pick the right subject and semester so others can find it.</li>
            <li>Files must be PDFs of 20 MB or less.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/browse">Browse notes</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/upload">Upload notes</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
