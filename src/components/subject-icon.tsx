import { Atom, BookOpen, Code2, FlaskConical, Languages, Sigma } from "lucide-react";

export function SubjectIcon({ subject, className }: { subject: string; className?: string }) {
  switch (subject) {
    case "C Programming":
      return <Code2 className={className} />;
    case "Mathematics":
      return <Sigma className={className} />;
    case "Physics":
      return <Atom className={className} />;
    case "Chemistry":
      return <FlaskConical className={className} />;
    case "English":
      return <Languages className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}
