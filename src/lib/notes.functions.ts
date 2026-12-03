import { createServerFn } from "@tanstack/react-start";
import { fetchNotes } from "./notes.server";

export const listNotes = createServerFn({ method: "GET" }).handler(async () => fetchNotes());
