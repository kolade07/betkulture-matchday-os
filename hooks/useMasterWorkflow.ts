"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getMatchById,
  loadMatchRecords,
  saveMatchRecord,
  saveMatchRecords,
  updateMatchById,
  type MatchRecord,
} from "@/lib/masterWorkflow";

export function useMatches() {
  const [records, setRecords] = useState<MatchRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(() => {
    setIsLoading(true);
    setError(null);
    try {
      setRecords(loadMatchRecords());
      setIsHydrated(true);
    } catch (caught) {
      console.error(caught);
      setError(caught instanceof Error ? caught.message : "Workflow records could not be loaded.");
      setIsHydrated(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("betkulture-master-records-updated", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("betkulture-master-records-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  const save = useCallback((record: MatchRecord) => {
    const saved = saveMatchRecord(record);
    refresh();
    return saved;
  }, [refresh]);

  const replaceAll = useCallback((nextRecords: MatchRecord[]) => {
    const saved = saveMatchRecords(nextRecords);
    refresh();
    return saved;
  }, [refresh]);

  return {
    error,
    hasData: records.length > 0,
    isHydrated,
    isLoading,
    records,
    refresh,
    replaceAll,
    save,
  };
}

export function useMatch(matchId?: string) {
  const { error, isHydrated, isLoading, records, refresh, save } = useMatches();
  const match = useMemo(
    () => (matchId ? records.find((record) => record.matchId === matchId) : undefined),
    [matchId, records],
  );

  const update = useCallback(
    (updates: Partial<MatchRecord>) => {
      if (!matchId) return undefined;
      const updated = updateMatchById(matchId, updates);
      refresh();
      return updated;
    },
    [matchId, refresh],
  );

  return { error, isHydrated, isLoading, match, refresh, save, update };
}

export const useMatchIntake = useMatches;
export const useDashboard = useMatches;
export const useMatchesCreated = useMatches;
export const useMatchRecords = useMatches;
export const useWorkflowTips = () => ({
  steps: [
    "Match Intake",
    "Shepherd Interpretation",
    "Article Brief",
    "Article Editor",
    "Social Atomiser",
    "QA Review",
    "Publishing",
    "Reports",
  ],
});

export function useShepherdInterpretation(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, shepherdData: workflow.match?.shepherdData };
}

export function useArticleDraft(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, articleDraft: workflow.match?.articleDraft };
}

export function useArticleCreation(matchId?: string) {
  return useArticleDraft(matchId);
}

export function useArticleBrief(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, articleBrief: workflow.match?.articleBrief };
}

export function useArticleEditor(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, editedArticle: workflow.match?.editedArticle };
}

export function useSocialAtomiser(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, socialAssets: workflow.match?.socialAssets ?? [] };
}

export function useAssetLibrary(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, assetFolder: workflow.match?.assetFolder };
}

export function usePublishingQueue(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, publishingItems: workflow.match?.publishingItems ?? [] };
}

export const usePublishing = usePublishingQueue;
export const useQAReview = useSocialAtomiser;
export const useAccount = useMatches;

export function useReports(matchId?: string) {
  const workflow = useMatch(matchId);
  return { ...workflow, report: workflow.match?.report };
}

void getMatchById;
