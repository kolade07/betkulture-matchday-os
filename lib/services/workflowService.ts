import { WorkflowError } from "@/lib/api/errors";
import { createWorkflowEvent as insertWorkflowEvent } from "@/lib/db/workflow";
import { updateMatchStatus } from "@/lib/db/matches";
import { getRouteForWorkflowStep } from "@/lib/routes";
import { getNextWorkflowStep } from "@/lib/workflow";
import type { MatchStatus } from "@/lib/types";

const validTransitions: Partial<Record<MatchStatus, MatchStatus[]>> = {
  atomising: ["qa", "scheduled"],
  drafting: ["qa"],
  intake: ["interpreting"],
  interpreting: ["drafting"],
  published: ["reviewed"],
  qa: ["atomising", "scheduled"],
  scheduled: ["published"],
};

export function assertValidTransition(currentStatus: MatchStatus, nextStatus: MatchStatus) {
  if (currentStatus === nextStatus) {
    return;
  }

  if (validTransitions[currentStatus]?.includes(nextStatus)) {
    return;
  }

  if (nextStatus === "reviewed") {
    return;
  }

  throw new WorkflowError("Invalid workflow transition.", {
    currentStatus,
    nextStatus,
  });
}

export async function createWorkflowEvent(request: Request, input: unknown) {
  return insertWorkflowEvent(request, input);
}

export async function transitionMatch(
  request: Request,
  matchId: string,
  currentStatus: MatchStatus,
  nextStatus: MatchStatus,
  context: Record<string, unknown> = {},
) {
  assertValidTransition(currentStatus, nextStatus);
  const match = await updateMatchStatus(request, matchId, nextStatus);
  await createWorkflowEvent(request, {
    eventType: context.eventType ?? `match_${nextStatus}`,
    fromStatus: currentStatus,
    matchId,
    metadata: context,
    toStatus: nextStatus,
  });

  return {
    match,
    nextRoute: getRouteForWorkflowStep(getNextWorkflowStep(nextStatus), matchId),
  };
}

export { getNextWorkflowStep, getRouteForWorkflowStep };
