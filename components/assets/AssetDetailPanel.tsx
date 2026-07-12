import { StatusPill } from "@/components/shared/StatusPill";
import type { Article, Match, MediaAsset } from "@/lib/types";

type AssetDetailPanelProps = {
  article?: Article;
  asset?: MediaAsset;
  exportMessage?: string;
  match?: Match;
  onDuplicate?: (asset: MediaAsset) => void;
  onExport?: (asset: MediaAsset) => void;
};

const detailButtonClasses =
  "inline-flex h-10 items-center justify-center rounded-md border border-stone-300 bg-white px-3 text-center text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800";

function formatDateTime(value?: string) {
  if (!value) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function AssetDetailPanel({
  article,
  asset,
  exportMessage,
  match,
  onDuplicate,
  onExport,
}: AssetDetailPanelProps) {
  if (!asset) {
    return (
      <aside className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-stone-950">Selected asset preview</h2>
        <p className="mt-3 text-sm leading-6 text-stone-600">
          Select an asset from the library to inspect metadata and source linkage.
        </p>
      </aside>
    );
  }

  return (
    <aside className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Selected asset preview
          </p>
          <h2 className="mt-2 text-lg font-semibold text-stone-950">{asset.title}</h2>
        </div>
        <StatusPill tone="stone">{asset.format}</StatusPill>
      </div>

      <div className="mt-5 rounded-md border border-stone-200 bg-stone-50 p-4">
        <p className="text-sm leading-6 text-stone-700">
          {asset.previewText ?? asset.content}
        </p>
        <p className="mt-4 border-t border-stone-200 pt-4 text-xs leading-5 text-stone-600">
          {asset.responsibleWording}
        </p>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-stone-950">Metadata</h3>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-md border border-stone-200 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Match
            </dt>
            <dd className="mt-1 text-stone-800">
              {match ? `${match.homeTeam} vs ${match.awayTeam}` : asset.matchId}
            </dd>
          </div>
          <div className="rounded-md border border-stone-200 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Channel
            </dt>
            <dd className="mt-1 text-stone-800">{asset.channel}</dd>
          </div>
          <div className="rounded-md border border-stone-200 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Status
            </dt>
            <dd className="mt-1 text-stone-800">{asset.status}</dd>
          </div>
          <div className="rounded-md border border-stone-200 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Editor
            </dt>
            <dd className="mt-1 text-stone-800">{asset.owner ?? "Unassigned"}</dd>
          </div>
          <div className="rounded-md border border-stone-200 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Updated
            </dt>
            <dd className="mt-1 text-stone-800">{formatDateTime(asset.updatedAt)}</dd>
          </div>
          <div className="rounded-md border border-stone-200 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Scheduled
            </dt>
            <dd className="mt-1 text-stone-800">{formatDateTime(asset.scheduledAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 rounded-md border border-stone-200 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Linked source article
        </p>
        <h3 className="mt-2 text-sm font-semibold leading-6 text-stone-950">
          {article?.title ?? asset.sourceArticleId}
        </h3>
        {article ? (
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {article.type} source with {article.status} status and responsible wording attached.
          </p>
        ) : null}
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <a
          className={detailButtonClasses}
          href={`/atomiser?articleId=${encodeURIComponent(
            asset.sourceArticleId,
          )}&assetId=${encodeURIComponent(asset.id)}`}
        >
          Edit in Social Atomiser
        </a>
        <button
          className={detailButtonClasses}
          onClick={() => onDuplicate?.(asset)}
          type="button"
        >
          Duplicate Asset
        </button>
        <button className={detailButtonClasses} onClick={() => onExport?.(asset)} type="button">
          Export Asset
        </button>
        <a
          className={detailButtonClasses}
          href={`/editor?articleId=${encodeURIComponent(asset.sourceArticleId)}`}
        >
          Open Source Article
        </a>
      </div>

      {exportMessage ? (
        <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          {exportMessage}
        </p>
      ) : null}
    </aside>
  );
}
