import { nanoid } from "nanoid";
import { scorecardSchema } from "@/lib/schemas";
import {
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { ScorecardItem } from "@/lib/types";

export async function createScorecardEntry(request: Request, input: unknown) {
  const parsed = scorecardSchema.parse(input);
  const entry: ScorecardItem = {
    articleId: parsed.articleId,
    atgArticleId: parsed.atgArticleId,
    btgArticleId: parsed.btgArticleId,
    headline: parsed.headline,
    id: parsed.id ?? `score-${parsed.matchId}-${nanoid(6)}`,
    keyMoments: parsed.keyMoments,
    learningNote: parsed.learningNote,
    matchId: parsed.matchId,
    responsibleWording: parsed.responsibleWording,
    status: parsed.status,
    summary: parsed.summary,
    updatedAt: new Date().toISOString(),
    whatFailed: parsed.whatFailed,
    whatHeld: parsed.whatHeld,
    workflowStep: parsed.workflowStep as ScorecardItem["workflowStep"],
  };

  return upsertWorkflowItem("scorecard", request, entry);
}

export async function updateScorecardEntry(
  request: Request,
  scorecardId: string,
  input: unknown,
) {
  return updateWorkflowItem("scorecard", request, scorecardId, {
    ...(input as Partial<ScorecardItem>),
    updatedAt: new Date().toISOString(),
  });
}

export async function getScorecardByMatchId(request: Request, matchId: string) {
  const items = await listWorkflowItems("scorecard", request, { matchId });

  return items[0];
}

export async function getScorecardById(request: Request, scorecardId: string) {
  return getWorkflowItem("scorecard", request, scorecardId);
}

export async function listScorecardEntries(request: Request) {
  return listWorkflowItems("scorecard", request);
}
