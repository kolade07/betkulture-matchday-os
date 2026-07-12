import type { ScanResult } from "@/lib/guardrails";
import { StatusPill } from "@/components/shared/StatusPill";
import type { ReviewContentType } from "@/components/qa/ReviewQueue";

type ReviewDocumentProps = {
  content: string;
  contentType: ReviewContentType;
  description: string;
  editable?: boolean;
  hasUnsavedChanges?: boolean;
  onContentChange?: (value: string) => void;
  onSaveEdit?: () => void;
  responsibleWording: string;
  saveState?: string;
  scan: ScanResult;
  title: string;
  typeLabel: string;
};

function normalise(value: string) {
  return value.replace(/\s+/g, " ").toLowerCase();
}

function highlightPhrases(text: string, phrases: string[]) {
  if (phrases.length === 0) {
    return text;
  }

  const escaped = phrases.map((phrase) =>
    phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"),
  );
  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");

  return text.split(pattern).map((part, index) => {
    const flagged = phrases.some((phrase) => normalise(phrase) === normalise(part));

    if (!flagged) {
      return part;
    }

    return (
      <mark
        className="rounded bg-red-100 px-1 font-semibold text-red-900"
        key={`${part}-${index}`}
      >
        {part}
      </mark>
    );
  });
}

export function ReviewDocument({
  content,
  contentType,
  description,
  editable = false,
  hasUnsavedChanges,
  onContentChange,
  onSaveEdit,
  responsibleWording,
  saveState,
  scan,
  title,
  typeLabel,
}: ReviewDocumentProps) {
  void description;
  void responsibleWording;
  const flaggedPhrases = [...scan.blockedPhrases, ...scan.pressureCtas];

  return (
    <section className="flex min-h-[32rem] max-h-[39rem] flex-col overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Selected {contentType}
          </p>
          <h2 className="mt-1 text-xl font-bold text-stone-950">{title}</h2>
        </div>
        <div className="flex shrink-0 gap-2">
          <StatusPill tone="stone">{typeLabel}</StatusPill>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-hidden p-5">
        {editable ? (
          <textarea
            className="h-full min-h-[18rem] w-full resize-none overflow-y-auto rounded-md border border-stone-200 bg-white p-6 text-sm leading-7 text-stone-800 outline-none"
            onChange={(event) => onContentChange?.(event.target.value)}
            value={content}
          />
        ) : (
          <article className="h-full min-h-[18rem] overflow-y-auto rounded-md border border-stone-200 bg-white p-6">
            <p className="whitespace-pre-wrap text-sm leading-7 text-stone-800">
              {highlightPhrases(content, flaggedPhrases)}
            </p>
          </article>
        )}
        <div className="flex items-center gap-3">
          {editable ? (
            <button className="bk-btn bk-btn-md text-sm" onClick={onSaveEdit} type="button">
              Save Edit
            </button>
          ) : null}
          {hasUnsavedChanges ? <span className="text-sm font-semibold text-amber-700">Unsaved changes</span> : null}
          {saveState ? <span className="text-sm font-semibold text-emerald-700">{saveState}</span> : null}
        </div>
      </div>
    </section>
  );
}
