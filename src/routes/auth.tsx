import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { lovable } from "@/integrations/lovable";

const RETURN_KEY = "ssn:return-to";
type ReturnTo = "/" | "/upload" | "/browse" | "/about";

function toReturnPath(value: unknown): ReturnTo | null {
  return value === "/" || value === "/upload" || value === "/browse" || value === "/about"
    ? value
    : null;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: ReturnTo } => {
    const r = toReturnPath(s["redirect"]);
    return r ? { redirect: r } : {};
  },
  head: () => ({
    meta: [
      { title: "Sign in — Smart Student Notes" },
      { name: "description", content: "Sign in to upload and share your study notes." },
      { property: "og:title", content: "Sign in — Smart Student Notes" },
      { property: "og:description", content: "Sign in to upload and share your study notes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [pending, setPending] = useState<"google" | "lovable" | null>(null);

  // Once a session exists, go back to where the student was headed.
  useEffect(() => {
    if (!ready || !user) return;
    const stored = toReturnPath(sessionStorage.getItem(RETURN_KEY));
    sessionStorage.removeItem(RETURN_KEY);
    void navigate({ to: search.redirect ?? stored ?? "/", replace: true });
  }, [ready, user, search.redirect, navigate]);

  async function signIn(provider: "google" | "lovable") {
    setPending(provider);
    if (search.redirect) sessionStorage.setItem(RETURN_KEY, search.redirect);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.redirected) return;
    setPending(null);
    if (result.error) {
      console.error(result.error);
      toast.error("Sign-in didn't finish. Please try again.");
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14 sm:py-20">
      <div className="rounded-2xl border bg-card p-7 shadow-card sm:p-9">
        <BrandMark className="size-12" />
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Sign in to upload notes</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Browsing and downloading are open to everyone. You only need an account to share your
          own notes.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => void signIn("google")}
            className="h-11 w-full gap-2.5 border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2] hover:text-[#1F1F1F]"
          >
            {pending === "google" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-[18px]!"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
            )}
            Continue with Google
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => void signIn("lovable")}
            className="h-11 w-full gap-2.5"
          >
            {pending === "lovable" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <LovableMark className="size-[18px]!" />
            )}
            Continue with Lovable
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Just looking?{" "}
          <Link to="/browse" className="font-medium text-primary hover:underline">
            Browse notes without signing in
          </Link>
        </p>
      </div>
    </div>
  );
}
