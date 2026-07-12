"use client";

import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";

type ArticleCanvasProps = {
  body: string;
  deck: string;
  metaDescription: string;
  onBodyChange: (value: string) => void;
  onDeckChange: (value: string) => void;
  onMetaDescriptionChange: (value: string) => void;
  onSaveDraft: () => void;
  onSendToQa: () => void;
  onTitleChange: (value: string) => void;
  previewHref: string;
  statusLabel?: string;
  title: string;
};

export function ArticleCanvas({
  body,
  deck,
  metaDescription,
  onBodyChange,
  onDeckChange,
  onMetaDescriptionChange,
  onSaveDraft,
  onSendToQa,
  onTitleChange,
  previewHref,
  statusLabel = "Draft",
  title,
}: ArticleCanvasProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-950">Article Canvas</h2>
          <p className="mt-1 text-sm text-stone-600">Editable matchday source article</p>
        </div>
        <StatusPill tone={getStatusTone(statusLabel)}>{statusLabel}</StatusPill>
      </div>

      <div className="space-y-5 p-5">
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Title</span>
          <input
            className="mt-2 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xl font-bold text-stone-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onTitleChange(event.target.value)}
            value={title}
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Deck</span>
          <textarea
            className="mt-2 min-h-20 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm leading-6 text-stone-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onDeckChange(event.target.value)}
            value={deck}
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-stone-700">Meta description</span>
          <textarea
            className="mt-2 min-h-20 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm leading-6 text-stone-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onMetaDescriptionChange(event.target.value)}
            value={metaDescription}
          />
        </label>

        <label className="block" id="article-body">
          <span className="text-sm font-semibold text-stone-700">Body</span>
          <textarea
            className="mt-2 min-h-[34rem] w-full rounded-md border border-stone-300 bg-white px-3 py-3 text-sm leading-7 text-stone-950 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            onChange={(event) => onBodyChange(event.target.value)}
            value={body}
          />
        </label>

        <div className="flex flex-col gap-3 border-t border-stone-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-stone-600">
            {title.length + deck.length + metaDescription.length + body.length} draft
            characters in the canvas.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={onSaveDraft}
              type="button"
            >
              Save Draft
            </button>
            <a
              className="bk-btn bk-btn-md text-sm"
              href={previewHref}
            >
              Preview
            </a>
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={onSendToQa}
              type="button"
            >
              Send to QA
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
