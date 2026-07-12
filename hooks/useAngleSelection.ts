"use client";

import { useCallback, useMemo } from "react";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { angleSelectionService } from "@/lib/services/angleSelectionService";

export function useAngleSelection(matchId?: string) {
  const workflow = useMatch(matchId);
  const selectAngle = useCallback(() => {
    if (!workflow.match) return undefined;
    const selected = angleSelectionService.selectContentAngle(workflow.match);
    workflow.refresh();
    return selected;
  }, [workflow]);

  const approveAngle = useCallback(() => {
    if (!workflow.match) return undefined;
    const selected = angleSelectionService.approveSelectedContentAngle(workflow.match.matchId);
    workflow.refresh();
    return selected;
  }, [workflow]);

  return useMemo(() => ({
    ...workflow,
    approveAngle,
    candidates: workflow.match?.contentAngleCandidates ?? [],
    selectAngle,
    selectedContentAngle: workflow.match?.selectedContentAngle,
  }), [approveAngle, selectAngle, workflow]);
}
