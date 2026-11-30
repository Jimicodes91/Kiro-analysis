import DOMPurify from "dompurify";

/**
 * Cleans user-written rich text (notes, comments, instructions) before it is put into the page
 * as HTML. Strips <script>, event handlers (onerror=…), javascript: links, iframes, forms, etc.,
 * and keeps normal formatting: bold, italics, lists, links, headings.
 *
 * Always use this with dangerouslySetInnerHTML or when loading saved HTML into an editor.
 */
export function sanitizeHtml(dirty: string | null | undefined): string {
  if (!dirty) return "";
  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "iframe", "form", "input", "button", "textarea", "select", "object", "embed"],
    FORBID_ATTR: ["style"],
  });
}

// Links in user content open in a new tab without giving the new page access to Pylott.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("href")) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});
