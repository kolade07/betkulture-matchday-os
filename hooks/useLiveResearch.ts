"use client";

import { useCallback, useMemo, useState } from "react";
import {
  updateMatchById,
  type AIIntelligenceBrief,
  type EvidenceSnapshot,
  type LiveDataBundle,
  type MatchRecord,
  type ResearchPurpose,
  type SourceMap,
} from "@/lib/masterWorkflow";

type LiveResearchResponse = {
  aiIntelligenceBrief: AIIntelligenceBrief;
  contextFilesUsed: string[];
  evidenceSnapshot?: EvidenceSnapshot;
  liveDataBundle: LiveDataBundle;
  sourceMap: SourceMap;
};

function endpointForPurpose(purpose: ResearchPurpose) {
  if (purpose === "match_intake" || purpose === "match_enrichment") return "/api/research/match";
  if (purpose === "atg_review") return "/api/research/result";
  if (purpose === "qa_review") return "/api/qa/live-check";
  if (purpose === "btg_brief" || purpose === "btg_draft") return "/api/intelligence/brief";
  return "/api/research/source-check";
}

export function useLiveResearch(matchRecord?: MatchRecord, defaultPurpose: ResearchPurpose = "report") {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [latest, setLatest] = useState<LiveResearchResponse>();

  const persistedBundle = useMemo(
    () => matchRecord?.liveDataBundles?.find((bundle) => bundle.researchPurpose === defaultPurpose) ?? matchRecord?.liveDataBundles?.at(-1),
    [defaultPurpose, matchRecord],
  );
  const persistedBrief = useMemo(
    () => matchRecord?.aiIntelligenceBriefs?.find((brief) => brief.workflowStage === defaultPurpose) ?? matchRecord?.aiIntelligenceBriefs?.at(-1),
    [defaultPurpose, matchRecord],
  );

  const runResearch = useCallback(async ({
    forceRefresh = false,
    platform,
    purpose = defaultPurpose,
    text,
  }: {
    forceRefresh?: boolean;
    platform?: string;
    purpose?: ResearchPurpose;
    text?: string;
  } = {}) => {
    if (!matchRecord) return undefined;

    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(endpointForPurpose(purpose), {
        body: JSON.stringify({
          forceRefresh,
          matchRecord,
          platform,
          researchPurpose: purpose,
          text,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error ?? "Live research failed.");
      }
      const result = body as LiveResearchResponse;
      setLatest(result);
      updateMatchById(matchRecord.matchId, {
        aiIntelligenceBriefs: [
          result.aiIntelligenceBrief,
          ...(matchRecord.aiIntelligenceBriefs ?? []).filter((brief) => brief.briefId !== result.aiIntelligenceBrief.briefId),
        ].slice(0, 12),
        evidenceSnapshots: result.evidenceSnapshot ? [
          result.evidenceSnapshot,
          ...(matchRecord.evidenceSnapshots ?? []).filter((snapshot) => snapshot.evidenceId !== result.evidenceSnapshot?.evidenceId),
        ].slice(0, 12) : matchRecord.evidenceSnapshots,
        liveDataBundles: [
          result.liveDataBundle,
          ...(matchRecord.liveDataBundles ?? []).filter((bundle) => bundle.bundleId !== result.liveDataBundle.bundleId),
        ].slice(0, 12),
      });
      return result;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Live research failed.");
      return undefined;
    } finally {
      setIsLoading(false);
    }
  }, [defaultPurpose, matchRecord]);

  return {
    aiIntelligenceBrief: latest?.aiIntelligenceBrief ?? persistedBrief,
    error,
    evidenceSnapshot: latest?.evidenceSnapshot ?? persistedBundle?.evidenceSnapshot ?? matchRecord?.evidenceSnapshots?.at(-1),
    isLoading,
    latest,
    liveDataBundle: latest?.liveDataBundle ?? persistedBundle,
    refresh: runResearch,
    runResearch,
    sourceMap: latest?.sourceMap,
  };
}
