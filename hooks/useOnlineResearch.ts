"use client";

import { useCallback, useMemo, useState } from "react";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { onlineResearchService } from "@/lib/services/onlineResearchService";

export function useOnlineResearch(matchId?: string) {
  const workflow = useMatch(matchId);
  const [error, setError] = useState("");
  const [isFetching, setIsFetching] = useState(false);

  const fetchMatchContext = useCallback(() => {
    if (!workflow.match) return undefined;
    setIsFetching(true);
    setError("");
    try {
      const snapshot = onlineResearchService.fetchOnlineResearchSnapshot(workflow.match);
      workflow.refresh();
      return snapshot;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not fetch match context.");
      return undefined;
    } finally {
      setIsFetching(false);
    }
  }, [workflow]);

  return useMemo(() => ({
    ...workflow,
    error: error || workflow.error,
    fetchMatchContext,
    isFetching,
    onlineResearchSnapshot: workflow.match?.onlineResearchSnapshot,
    refreshSources: fetchMatchContext,
    sourceFacts: workflow.match?.sourceFacts ?? [],
  }), [error, fetchMatchContext, isFetching, workflow]);
}
