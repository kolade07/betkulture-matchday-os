"use client";

import { useCallback, useMemo, useState } from "react";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { matchIntelligenceSnapshotService } from "@/lib/services/matchIntelligenceService";

export function useMatchIntelligence(matchId?: string) {
  const workflow = useMatch(matchId);
  const [error, setError] = useState("");
  const [isBuilding, setIsBuilding] = useState(false);

  const buildSnapshot = useCallback(() => {
    if (!workflow.match) return undefined;
    setIsBuilding(true);
    setError("");
    try {
      const snapshot = matchIntelligenceSnapshotService.buildMatchIntelligenceSnapshot(workflow.match);
      matchIntelligenceSnapshotService.saveMatchIntelligenceSnapshot(workflow.match.matchId, snapshot);
      workflow.refresh();
      return snapshot;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not build match intelligence.");
      return undefined;
    } finally {
      setIsBuilding(false);
    }
  }, [workflow]);

  return useMemo(() => ({
    ...workflow,
    buildSnapshot,
    error: error || workflow.error,
    isBuilding,
    matchIntelligenceSnapshot: workflow.match?.matchIntelligenceSnapshot,
    selectedContentAngle: workflow.match?.selectedContentAngle,
  }), [buildSnapshot, error, isBuilding, workflow]);
}
