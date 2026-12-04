import { Button } from "@/components/ui/button";
import PersonAvatar from "@/components/ui/person-avatar";
import useDisclosure from "@/hooks/use-disclosure";
import { NoteDetails } from "@/types/api.types";
import { formatRelative } from "date-fns";
import { Dot, Eye, EyeOff, MessageCircleDashed } from "lucide-react";
import useSetNoteVisibility from "@/hooks/project-modules/note/use-set-note-visibility";
import NoteCommentSection from "../../template/note-comment-template";
import { sanitizeHtml } from "@/lib/sanitize-html";

export default function NoteCard({ note }: { note: NoteDetails }) {
  const { isOpen, onToggle } = useDisclosure();
  const setVisibility = useSetNoteVisibility(note.project_id, note.id);
  const isVisibleToClient = !!note.is_visible_to_client;
  return (
    <div className="px-5 py-3 space-y-4 rounded-lg border border-brand-border bg-[#F8F8F8]">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="flex items-center gap-2">
            <PersonAvatar {...note.author} />
            <p className="text-sm font-bold capitalize">
              {note?.author?.name ?? note?.author?.email}
            </p>
          </div>
          <Dot />
          <p className="text-xs text-brand-fade capitalize">
            {formatRelative(note?.created_at, new Date())}
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className={`h-7 gap-1.5 rounded-full px-2.5 text-xs font-medium ${
            isVisibleToClient
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-gray-200 bg-white text-brand-fade"
          }`}
          title={
            isVisibleToClient
              ? "Clients on this project can see this note. Click to make it internal."
              : "Only your team can see this note. Click to show it to the client."
          }
          aria-pressed={isVisibleToClient}
          isLoading={setVisibility.isPending}
          onClick={() =>
            setVisibility
              .mutateAsync({ is_visible_to_client: !isVisibleToClient })
              .catch(console.error)
          }
        >
          {isVisibleToClient ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          {isVisibleToClient ? "Visible to client" : "Internal"}
        </Button>
      </div>
      <div className="flex justify-between items-end">
        <p
          className="text-sm text-primary note-details"
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(note.content),
          }}
        ></p>
        <Button
          size="icon"
          variant="outline"
          className="px-0 py-0 h-fit bg-transparent outline-none shadow-none border-0"
          onClick={onToggle}
        >
          <MessageCircleDashed />
        </Button>
      </div>
      {isOpen && <NoteCommentSection note={note} />}
    </div>
  );
}
