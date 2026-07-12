import type { Article } from "@/lib/types";
import { StatusPill } from "@/components/shared/StatusPill";

type SourceArticlePanelProps = {
  article: Article;
  selectedChannels?: string[];
  selectedFormats?: string[];
  tone?: string;
};

export function SourceArticlePanel({
  article,
  selectedChannels = [],
  selectedFormats = [],
  tone = "Measured local context",
}: SourceArticlePanelProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Source article
          </p>
          <h2 className="mt-1 text-xl font-bold text-stone-950">{article.title}</h2>
        </div>
        <div className="flex gap-2">
          <StatusPill tone="green">{article.type}</StatusPill>
          <StatusPill tone="amber">Approved source</StatusPill>
        </div>
      </div>

      <p className="mt-4 max-w-4xl text-sm leading-6 text-stone-600">
        {article.metaDescription}
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Article ID
          </p>
          <p className="mt-1 break-words text-sm font-semibold text-stone-950">
            {article.id}
          </p>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Match ID
          </p>
          <p className="mt-1 break-words text-sm font-semibold text-stone-950">
            {article.matchId}
          </p>
        </div>
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Responsible note
          </p>
          <p className="mt-1 text-sm font-semibold text-emerald-950">
            {article.responsibleWording}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Selected formats
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedFormats.map((format) => (
              <StatusPill key={format} tone="stone">
                {format}
              </StatusPill>
            ))}
          </div>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Selected channels
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedChannels.map((channel) => (
              <StatusPill key={channel} tone="stone">
                {channel}
              </StatusPill>
            ))}
          </div>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Tone
          </p>
          <p className="mt-1 text-sm font-semibold text-stone-950">{tone}</p>
        </div>
      </div>
    </section>
  );
}
