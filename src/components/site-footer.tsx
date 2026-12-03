import { Link } from "@tanstack/react-router";
import { BrandMark } from "@/components/brand-mark";
import { SUBJECTS } from "@/lib/notes";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark className="size-9" />
            <span className="text-lg font-bold tracking-tight">
              Smart Student <span className="text-primary">Notes</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A shared library of study notes, built by college students for college students.
          </p>
        </div>

        <nav aria-label="Explore">
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li>
              <Link to="/browse" className="hover:text-primary">
                Browse Notes
              </Link>
            </li>
            <li>
              <Link to="/upload" className="hover:text-primary">
                Upload Notes
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-primary">
                About Us
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Subjects">
          <h2 className="text-sm font-semibold">Subjects</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {SUBJECTS.map((subject) => (
              <li key={subject}>
                <Link to="/browse" search={{ subject }} className="hover:text-primary">
                  {subject}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold">Sharing guidelines</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>Upload only notes you wrote or may share.</li>
            <li>PDF files up to 20 MB.</li>
            <li>Use a clear title, subject and semester.</li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Smart Student Notes. All rights reserved.</p>
          <p>Made for students, by students.</p>
        </div>
      </div>
    </footer>
  );
}
