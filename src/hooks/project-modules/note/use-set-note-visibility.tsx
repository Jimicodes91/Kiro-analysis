import useCustomMutation from "@/hooks/use-mutationaction";
import { ENDPOINTS, QUERYKEYS } from "@/lib/constants";
import { useQueryClient } from "@tanstack/react-query";

export interface SetNoteVisibilityRequest {
  is_visible_to_client: boolean;
}

/** Staff only: show or hide a note in the client portal. */
const useSetNoteVisibility = (projectId: string, noteId: string) => {
  const queryClient = useQueryClient();

  return useCustomMutation<Record<string, unknown>, SetNoteVisibilityRequest>({
    method: "patch",
    endpoint: ENDPOINTS.SET_NOTE_VISIBILITY(projectId, noteId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERYKEYS.GET_ALL_PROJECT_NOTES],
      });
    },
  });
};

export default useSetNoteVisibility;
