"use client";

import { useEffect } from "react";
import { StatusPill } from "@/components/shared/StatusPill";
import { useLiveResearch } from "@/hooks/useLiveResearch";
import type { MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";

type LiveResearchPanelProps = {
  autoRun?: boolean;
  matchRecord?: MatchRecord;
  purpose?: ResearchPurpose;
  title?: string;
};

function freshnessTone(status?: string) {
  if (status === "fresh") return "green" as const;
  if (status === "acceptable") return "amber" as const;
  if (status === "stale") return "red" as const;
  return "stone" as const;
}

export function LiveResearchPanel({
  autoRun = false,
  matchRecord,
  purpose = "report",
  title = "Live Research",
}: LiveResearchPanelProps) {
  const {
    aiIntelligenceBrief,
    error,
    evidenceSnapshot,
    isLoading,
    liveDataBundle,
    refresh,
  } = useLiveResearch(matchRecord, purpose);

  useEffect(() => {
    if (autoRun && matchRecord && !liveDataBundle && !isLoading) {
      void refresh({ purpose });
    }
  }, [autoRun, isLoading, liveDataBundle, matchRecord, purpose, refresh]);

  const freshness = liveDataBundle?.sources.some((source) => source.freshnessStatus === "stale")
    ? "stale"
    : liveDataBundle?.sources.some((source) => source.freshnessStatus === "unknown")
      ? "unknown"
      : liveDataBundle?.sources.some((source) => source.freshnessStatus === "acceptable")
        ? "acceptable"
        : liveDataBundle
          ? "fresh"
          : "unknown";

  const intelligenceStatus = evidenceSnapshot?.status ?? (liveDataBundle ? "draft_only" : "unknown");
  const externalSources = evidenceSnapshot?.sources.filter((source) => !["internal", "user_provided"].includes(source.sourceType)) ?? [];
  const factsExtracted = evidenceSnapshot?.extractedFacts.length ?? 0;
  const honestStatusLabel =
    evidenceSnapshot?.sourceConflicts.length ? "Blocked: conflicting facts" :
    intelligenceStatus === "draft_only" && externalSources.length > 0 && factsExtracted === 0 ? "Sources found, facts not extracted" :
    intelligenceStatus === "draft_only" ? "Draft-only intelligence" :
    intelligenceStatus === "source_grounded" ? "Source-grounded" :
    intelligenceStatus === "verified" ? "Verified" :
    intelligenceStatus.replaceAll("_", " ");
  const statusTone =
    intelligenceStatus === "verified" ? "green" :
    intelligenceStatus === "source_grounded" ? "blue" :
    intelligenceStatus === "blocked" ? "red" :
    "amber";

  return (
    <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-stone-950">{title}</h3>
          <p className="mt-1 text-xs text-stone-500">
            {liveDataBundle ? `Last checked ${new Date(liveDataBundle.createdAt).toLocaleString()}` : "No live source check has run yet."}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <StatusPill tone={statusTone}>{honestStatusLabel}</StatusPill>
          <StatusPill tone={freshnessTone(freshness)}>{freshness}</StatusPill>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      ) : null}

      <div className="mt-4 grid gap-3">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Sources</p>
          <p className="mt-1 text-sm font-semibold text-stone-950">{externalSources.length} fetched</p>
          {liveDataBundle?.sourceCandidates?.length ? (
            <p className="mt-1 text-xs text-stone-600">{liveDataBundle.sourceCandidates.length} autonomous candidates discovered</p>
          ) : null}
          {evidenceSnapshot ? (
            <p className="mt-1 text-xs text-stone-600">{factsExtracted} structured facts extracted</p>
          ) : null}
          {liveDataBundle?.providerStatuses.length ? (
            <ul className="mt-2 space-y-1 text-xs text-stone-600">
              {liveDataBundle.providerStatuses.map((provider) => (
                <li key={provider.provider}>
                  <span className="font-semibold">{provider.provider}:</span> {provider.status.replaceAll("_", " ")}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {evidenceSnapshot ? (
          <div className="rounded-md border border-stone-200 bg-white p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Verified facts</p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-stone-700">
              <div><dt className="font-semibold">Competition</dt><dd>{evidenceSnapshot.verifiedFacts.competition || "Needs check"}</dd></div>
              <div><dt className="font-semibold">Round</dt><dd>{evidenceSnapshot.verifiedFacts.round || "Needs check"}</dd></div>
              <div><dt className="font-semibold">Kickoff</dt><dd>{evidenceSnapshot.verifiedFacts.kickoffTime || "Needs check"}</dd></div>
              <div><dt className="font-semibold">Venue</dt><dd>{evidenceSnapshot.verifiedFacts.venue || "Needs check"}</dd></div>
            </dl>
          </div>
        ) : null}

        {aiIntelligenceBrief ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">AI intelligence used</p>
            <p className="mt-1 text-sm leading-6 text-emerald-900">{aiIntelligenceBrief.recommendedOutputDirection}</p>
          </div>
        ) : null}

        {liveDataBundle?.conflicts.length ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Source conflicts</p>
            <ul className="mt-2 space-y-1 text-sm text-amber-900">
              {liveDataBundle.conflicts.map((conflict) => (
                <li key={`${conflict.field}-${conflict.liveSourceValue}`}>{conflict.field}: review {conflict.matchRecordValue} vs {conflict.liveSourceValue}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {liveDataBundle?.missingFacts.length ? (
          <div className="rounded-md border border-stone-200 bg-white p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Missing facts</p>
            <ul className="mt-2 space-y-1 text-sm text-stone-700">
              {liveDataBundle.missingFacts.map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
          </div>
        ) : null}

        {liveDataBundle?.sourceCandidates?.length ? (
          <div className="rounded-md border border-stone-200 bg-white p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Discovered sources</p>
            <ul className="mt-2 space-y-1 text-xs text-stone-700">
              {liveDataBundle.sourceCandidates.slice(0, 5).map((source) => (
                <li className="flex items-start justify-between gap-2" key={source.sourceId}>
                  <span>{source.title}</span>
                  <span className="shrink-0 text-stone-400">{source.robotsStatus}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <button
        className="bk-btn bk-btn-md mt-4 w-full text-sm"
        disabled={!matchRecord || isLoading}
        onClick={() => void refresh({ forceRefresh: true, purpose })}
        type="button"
      >
        {isLoading ? "Refreshing..." : "Refresh live sources"}
      </button>
    </section>
  );
}
