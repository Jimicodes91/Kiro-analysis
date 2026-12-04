import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useGetAllProjectNotes from "@/hooks/project-modules/note/use-get-all-project-notes";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { formatRelative } from "date-fns";
import { MessageSquareText } from "lucide-react";
import { useMemo } from "react";

/** How many notes the card shows before it stops. */
const MAX_NOTES = 5;

/**
 * Notes the firm chose to share with the client ("Show to client").
 * The API only returns those notes to clients, so everything listed here was shared on purpose.
 */
export default function TeamNotesCard({ projectId }: { projectId: string }) {
  const notes = useGetAllProjectNotes(projectId);

  const sharedNotes = useMemo(() => {
    const list = notes?.value?.data ?? [];
    return [...list]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, MAX_NOTES);
  }, [notes?.value?.data]);

  if (!projectId) return null;

  return (
    <Card>
      <CardHeader className="space-y-0">
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageSquareText className="size-5 text-black" />
          Notes from your team
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Updates your team has shared about this project.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {notes?.isPending ? (
          <div className="space-y-3">
            <div className="h-4 w-48 rounded bg-slate-200 animate-pulse" />
            <div className="h-12 w-full rounded bg-slate-200 animate-pulse" />
          </div>
        ) : sharedNotes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notes have been shared with you yet.</p>
        ) : (
          sharedNotes.map((note) => (
            <div key={note.id} className="rounded-lg border border-brand-border bg-[#F8F8F8] px-4 py-3 space-y-1.5">
              <p className="text-xs text-brand-fade">
                <span className="font-semibold text-primary">
                  {note?.author?.name ?? "Your team"}
                </span>{" "}
                · {formatRelative(new Date(note.created_at), new Date())}
              </p>
              <div
                className="text-sm text-primary note-details"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(note.content) }}
              />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
