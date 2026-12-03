import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { NOTES_BUCKET, type Note } from "./notes";

type FileRef = Pick<Note, "file_path" | "file_name">;

async function signedUrl(note: FileRef, download: boolean): Promise<string> {
  const bucket = supabase.storage.from(NOTES_BUCKET);
  const { data, error } = download
    ? await bucket.createSignedUrl(note.file_path, 300, { download: note.file_name })
    : await bucket.createSignedUrl(note.file_path, 300);
  if (error || !data) throw error ?? new Error("No link returned");
  return data.signedUrl;
}

export async function downloadNote(note: FileRef): Promise<void> {
  try {
    const url = await signedUrl(note, true);
    const a = document.createElement("a");
    a.href = url;
    a.download = note.file_name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success("Download started", { description: note.file_name });
  } catch (e) {
    console.error(e);
    toast.error("This file could not be downloaded. Please try again.");
  }
}

export async function viewNote(note: FileRef): Promise<void> {
  // Open the tab during the click so the browser does not block it, then point it at the file.
  const tab = window.open("", "_blank");
  try {
    const url = await signedUrl(note, false);
    if (tab) tab.location.href = url;
    else window.location.assign(url);
  } catch (e) {
    console.error(e);
    tab?.close();
    toast.error("This file could not be opened. Please try again.");
  }
}
