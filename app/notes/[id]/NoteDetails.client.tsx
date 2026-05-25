"use client";

import { useParams } from "next/navigation";
import {
  HydrationBoundary,
  useQuery,
  type DehydratedState,
} from "@tanstack/react-query";
import { fetchNoteById } from "@/lib/api";
import type { Note } from "@/types/note";
import css from "./NoteDetails.module.css";

interface NoteDetailsClientProps {
  dehydratedState?: DehydratedState | null;
}

const NoteDetailsContent = () => {
  const params = useParams();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const {
    data: note,
    isLoading,
    error,
  } = useQuery<Note, Error>({
    queryKey: ["Notes", id ?? ""],
    queryFn: () => fetchNoteById(id ?? ""),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <p>Loading, please wait...</p>;
  }

  if (error || !note) {
    return <p>Something went wrong.</p>;
  }

  return (
    <div className={css.container}>
      <div className={css.item}>
        <div className={css.header}>
          <h2>{note.title}</h2>
        </div>
        <p className={css.tag}>{note.tag}</p>
        <p className={css.content}>{note.content}</p>
        <p className={css.date}>{new Date(note.createdAt).toLocaleString()}</p>
      </div>
    </div>
  );
};

const NoteDetailsClient = ({ dehydratedState }: NoteDetailsClientProps) => {
  return (
    <HydrationBoundary state={dehydratedState}>
      <NoteDetailsContent />
    </HydrationBoundary>
  );
};

export default NoteDetailsClient;
