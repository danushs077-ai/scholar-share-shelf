<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Notes are read through `listNotes` (`src/lib/notes.functions.ts`) with the `["notes"]` query; search and filters run in the browser via `filterNotes` in `src/lib/notes.ts`. Why: the list is small and filtering stays instant and testable.
- The allowed subjects, semesters and upload limits live in `src/lib/notes.ts` and are mirrored by CHECK constraints on `public.notes`. Why: one place to change, with the database refusing bad rows.
- The `notes` storage bucket is private (the workspace blocks public buckets); files are opened with short-lived signed links from `src/lib/note-files.ts`. Why: public file URLs are not available.
- Uploads run in the browser as the signed-in user (file to `<user id>/…` in the bucket, then the row), under `src/routes/_authenticated/`. Why: access rules, not app code, decide who may upload.
- `AuthProvider` in `src/hooks/use-auth.tsx` holds the only auth-state listener. Why: more listeners thrash the router and cache.
- Filter state on `/browse` lives in the URL (`q`, `subject`, `semester`). Why: filtered views can be shared and survive reloads.
