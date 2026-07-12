"use client";

import { useMemo } from "react";
import { useMatches, useMatch } from "@/hooks/useMasterWorkflow";
import { getWorkflowRoute, type WorkflowRouteStep } from "@/lib/workflowNavigation";
import {
  getMatchWorkflowState,
  workflowIntelligenceService,
} from "@/lib/workflowIntelligenceService";

export function useWorkflowIntelligence() {
  const { error, isHydrated, isLoading, records, refresh } = useMatches();

  return useMemo(() => ({
    error,
    getMatchWorkflowState,
    getWorkflowRoute,
    isHydrated,
    isLoading,
    records,
    refresh,
    states: records.map((record) => getMatchWorkflowState(record)).filter(Boolean),
    workflowIntelligenceService,
  }), [error, isHydrated, isLoading, records, refresh]);
}

export function useMatchWorkflowState(matchId?: string) {
  const workflow = useMatch(matchId);
  const state = useMemo(
    () => (workflow.match ? getMatchWorkflowState(workflow.match) : undefined),
    [workflow.match],
  );

  return { ...workflow, workflowState: state };
}

export function useRouteGuard(matchId?: string) {
  const { error, isHydrated, isLoading, match, refresh } = useMatch(matchId);

  return {
    error,
    isHydrated,
    isLoading,
    match,
    notFound: Boolean(isHydrated && !isLoading && matchId && !match),
    ready: Boolean(isHydrated && !isLoading && match),
    refresh,
  };
}

export function useMatchRecord(matchId?: string) {
  return useMatchWorkflowState(matchId);
}

export function useIndividualReport(matchId?: string) {
  return useMatchWorkflowState(matchId);
}

export function getRouteForStep(matchId: string, step: WorkflowRouteStep) {
  return getWorkflowRoute(matchId, step);
}
