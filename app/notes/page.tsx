import type { DehydratedState } from "@tanstack/react-query";
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { fetchNotes } from "@/lib/api";
import NotesClient from "./Notes.client";

export const dynamic = "force-dynamic";

const NotesPage = async () => {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["Notes", "", 1],
    queryFn: () => fetchNotes("", 1),
  });

  const dehydratedState: DehydratedState = dehydrate(queryClient);

  return <NotesClient dehydratedState={dehydratedState} />;
};

export default NotesPage;
