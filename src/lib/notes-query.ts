import { queryOptions } from "@tanstack/react-query";
import { listNotes } from "./notes.functions";

export const notesQueryOptions = queryOptions({
  queryKey: ["notes"],
  queryFn: () => listNotes(),
  staleTime: 30_000,
});
