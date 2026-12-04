import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NoteCard from "./note-card";
import TeamNotesCard from "@/pages/client/home/components/team-notes-card";
import type { NoteDetails } from "@/types/api.types";

const mutateAsync = vi.fn(() => Promise.resolve({}));
vi.mock("@/hooks/project-modules/note/use-set-note-visibility", () => ({
  default: () => ({ mutateAsync, isPending: false }),
}));

let notesResponse: { isPending: boolean; value?: { data: NoteDetails[] } } = { isPending: false, value: { data: [] } };
vi.mock("@/hooks/project-modules/note/use-get-all-project-notes", () => ({
  default: () => notesResponse,
}));

vi.mock("../../template/note-comment-template", () => ({ default: () => null }));

const note = (overrides: Partial<NoteDetails> = {}): NoteDetails => ({
  id: "n1",
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-01T10:00:00Z",
  project_id: "p1",
  note_id: "n1",
  author_id: "u1",
  content: "<b>Visa appointment booked</b><img src=x onerror=\"alert(1)\">",
  author: { id: "u1", name: "Hadiza", email: "hadiza@firm.com" },
  ...overrides,
});

describe("Note visibility switch (staff)", () => {
  beforeEach(() => mutateAsync.mockClear());

  it("shows an internal note as Internal and asks to make it visible when clicked", () => {
    render(<NoteCard note={note({ is_visible_to_client: false })} />);
    const button = screen.getByRole("button", { name: /internal/i });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    expect(mutateAsync).toHaveBeenCalledWith({ is_visible_to_client: true });
  });

  it("shows a shared note as Visible to client and asks to make it internal when clicked", () => {
    render(<NoteCard note={note({ is_visible_to_client: 1 })} />);
    const button = screen.getByRole("button", { name: /visible to client/i });
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button);
    expect(mutateAsync).toHaveBeenCalledWith({ is_visible_to_client: false });
  });

  it("treats a note with no flag as internal", () => {
    render(<NoteCard note={note()} />);
    expect(screen.getByRole("button", { name: /internal/i })).toBeInTheDocument();
  });
});

describe("Notes from your team (client portal)", () => {
  it("lists shared notes, newest first, with scripts stripped", () => {
    notesResponse = {
      isPending: false,
      value: {
        data: [
          note({ id: "old", created_at: "2026-11-01T10:00:00Z", content: "Older update" }),
          note({ id: "new", created_at: "2026-12-02T10:00:00Z" }),
        ],
      },
    };
    const { container } = render(<TeamNotesCard projectId="p1" />);
    const items = screen.getAllByText(/Hadiza/);
    expect(items).toHaveLength(2);
    const text = container.textContent ?? "";
    expect(text.indexOf("Visa appointment booked")).toBeLessThan(text.indexOf("Older update"));
    expect(container.querySelector("img")?.getAttribute("onerror")).toBeNull();
  });

  it("says nothing has been shared when the list is empty", () => {
    notesResponse = { isPending: false, value: { data: [] } };
    render(<TeamNotesCard projectId="p1" />);
    expect(screen.getByText(/no notes have been shared with you yet/i)).toBeInTheDocument();
  });

  it("renders nothing without a project", () => {
    const { container } = render(<TeamNotesCard projectId="" />);
    expect(container).toBeEmptyDOMElement();
  });
});
