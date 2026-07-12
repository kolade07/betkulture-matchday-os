"use client";

import { useMemo } from "react";
import { useMatches } from "@/hooks/useMasterWorkflow";
import { getMatchNextAction } from "@/hooks/useMatchNextAction";
import { getMatchWorkflowState } from "@/lib/workflowIntelligenceService";
import { getWorkflowRoute } from "@/lib/workflowNavigation";
import { formatTeamName } from "@/lib/formatting";

export function useMatchesCreated() {
  const matches = useMatches();

  const strips = useMemo(() => matches.records.map((record) => {
    const fixture = `${formatTeamName(record.userInput.teamA)} vs ${formatTeamName(record.userInput.teamB)}`;
    const nextAction = getMatchNextAction(record);
    const workflowState = getMatchWorkflowState(record);

    return {
      competition: record.userInput.tournament,
      date: record.userInput.matchDate,
      fixture,
      matchId: record.matchId,
      nextAction,
      priorityScore: record.aiEnrichment.priorityScore,
      priorityTier: record.aiEnrichment.priorityTier,
      record,
      reportRoute: getWorkflowRoute(record.matchId, "report"),
      round: record.userInput.round,
      time: record.userInput.kickoffTime,
      viewRecordRoute: getWorkflowRoute(record.matchId, "matchRecord"),
      workflowState,
    };
  }), [matches.records]);

  return { ...matches, strips };
}
