"use client";

import { useMemo } from "react";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { getMatchWorkflowState, workflowIntelligenceService } from "@/lib/workflowIntelligenceService";

export function useWorkflowState(matchId?: string) {
  const workflow = useMatch(matchId);
  const workflowState = useMemo(
    () => (workflow.match ? getMatchWorkflowState(workflow.match) : undefined),
    [workflow.match],
  );

  return {
    ...workflow,
    service: workflowIntelligenceService,
    workflowState,
  };
}
