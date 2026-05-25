"use client";

import { useMemo, useState } from "react";
import {
  HydrationBoundary,
  QueryClient,
  QueryClientProvider,
  useQuery,
  type DehydratedState,
} from "@tanstack/react-query";
import { fetchNotes, type FetchNotesResponse } from "@/lib/api";
import SearchBox from "@/components/SearchBox/SearchBox";
import NoteList from "@/components/NoteList/NoteList";
import Pagination from "@/components/Pagination/Pagination";
import Modal from "@/components/Modal/Modal";
import NoteForm from "@/components/NoteForm/NoteForm";

interface NotesClientProps {
  dehydratedState: DehydratedState;
}

function NotesContent() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const queryKey = useMemo(
    () => ["Notes", query, page] as const,
    [query, page],
  );

  const { data, isLoading, isError } = useQuery<
    FetchNotesResponse,
    Error,
    FetchNotesResponse
  >({
    queryKey,
    queryFn: () => fetchNotes(query, page),
    staleTime: 1000 * 60,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  const handleOpenModal = () => {
    setIsOpenModal(true);
  };

  const handleCloseModal = () => {
    setIsOpenModal(false);
  };

  return (
    <div>
      <header
        style={{
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <SearchBox onChange={handleSearch} />
        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
        <button
          type="button"
          onClick={handleOpenModal}
          style={{ padding: "0.75rem 1rem", cursor: "pointer" }}
        >
          Create note +
        </button>
      </header>

      {isLoading ? (
        <p>Loading notes...</p>
      ) : isError ? (
        <p>Unable to load notes. Please try again.</p>
      ) : notes.length > 0 ? (
        <NoteList notes={notes} />
      ) : (
        <p>No notes found.</p>
      )}

      {isOpenModal && (
        <Modal onClose={handleCloseModal}>
          <NoteForm closeModal={handleCloseModal} />
        </Modal>
      )}
    </div>
  );
}

const NotesClient = ({ dehydratedState }: NotesClientProps) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <HydrationBoundary state={dehydratedState}>
        <NotesContent />
      </HydrationBoundary>
    </QueryClientProvider>
  );
};

export default NotesClient;
