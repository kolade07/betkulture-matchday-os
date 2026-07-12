import { useState } from "react";
import type { ScanResult } from "@/lib/guardrails";
import { AppDialog } from "@/components/shared/AppDialog";
import type { ReviewContentType } from "@/components/qa/ReviewQueue";

type QaChecklistProps = {
  contentType: ReviewContentType;
  hasBtgAtgSeparation: boolean;
  hasInternalLinks: boolean;
  hasSeoStructure: boolean;
  notes: string[];
  onAddComment: (note: string) => void;
  onApprove: () => void;
  onRequestRevision: () => void;
  scan: ScanResult;
};

export function QaChecklist({
  contentType,
  hasBtgAtgSeparation,
  hasInternalLinks,
  hasSeoStructure,
  notes,
  onAddComment,
  onApprove,
  onRequestRevision,
  scan,
}: QaChecklistProps) {
  void onRequestRevision;
  void hasBtgAtgSeparation;
  void hasInternalLinks;
  void hasSeoStructure;
  void scan;
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState("");

  const approveLabel =
    contentType === "article"
      ? "Approve Article → Social Atomiser"
      : "Approve Asset → Publishing";

  return (
    <section className="space-y-5">
      <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-stone-950">Actions</h2>
        <button
          className="bk-btn bk-btn-md w-full text-sm"
          onClick={() => setCommentOpen(true)}
          type="button"
        >
          Comment
        </button>
        <button
          className="bk-btn bk-btn-md w-full text-sm"
          onClick={onApprove}
          type="button"
        >
          {approveLabel}
        </button>
      </div>

      <div className="max-h-[22rem] overflow-y-auto rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-base font-semibold text-stone-950">Reviewer Notes</p>
        <div className="mt-3 space-y-2">
          {notes.length > 0 ? (
            notes.map((note) => (
              <details className="rounded-md border border-stone-200 bg-stone-50 p-3 text-sm text-stone-700" key={note}>
                <summary className="cursor-pointer font-semibold">{note.slice(0, 72)}{note.length > 72 ? "..." : ""}</summary>
                <p className="mt-2 leading-6">{note}</p>
              </details>
            ))
          ) : (
            <p className="text-sm leading-6 text-stone-600">No notes yet.</p>
          )}
        </div>
      </div>
      <AppDialog
        footer={
          <div className="flex justify-end gap-2">
            <button className="min-h-10 rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800" onClick={() => setCommentOpen(false)} type="button">Cancel</button>
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={() => {
                if (!comment.trim()) return;
                onAddComment(`Admin Desk · ${new Date().toLocaleString()}: ${comment.trim()}`);
                setComment("");
                setCommentOpen(false);
              }}
              type="button"
            >
              Submit
            </button>
          </div>
        }
        onOpenChange={setCommentOpen}
        open={commentOpen}
        size="sm"
        title="Add QA Comment"
      >
            <textarea
              className="mt-4 min-h-32 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none"
              onChange={(event) => setComment(event.target.value)}
              placeholder="Write the revision note or approval context..."
              value={comment}
            />
      </AppDialog>
    </section>
  );
}
