import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Note } from "./notes";

// Public, read-only client: notes are readable by anyone through a narrow SELECT policy.
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchNotes(): Promise<Note[]> {
  const { data, error } = await publicClient()
    .from("notes")
    .select(
      "id, title, subject, semester, description, file_path, file_name, file_size, uploader_name, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) {
    console.error("fetchNotes failed", error);
    throw new Error("Could not load notes");
  }
  return data;
}
