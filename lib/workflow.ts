import {
  articles,
  assets,
  matches,
  publishingItems,
  scorecardItems,
} from "@/lib/seedData";
import { getRouteForWorkflowStep } from "@/lib/routes";
import type {
  Article,
  ArticleStatus,
  AssetStatus,
  MatchStatus,
  PublishingStatus,
  WorkflowStepId,
} from "@/lib/types";

export const workflowSteps = [
  { id: "dashboard", label: "Dashboard" },
  { id: "match_intake", label: "Match Intake" },
  { id: "shepherd", label: "Shepherd Interpretation" },
  { id: "editor", label: "Article Editor" },
  { id: "qa_article", label: "QA Review" },
  { id: "atomiser", label: "Social Atomiser" },
  { id: "qa_asset", label: "QA Review" },
  { id: "publishing", label: "Publishing" },
  { id: "public_hub", label: "Public Hub" },
  { id: "match_detail", label: "Match Detail" },
  { id: "scorecard", label: "Scorecard" },
] as const satisfies ReadonlyArray<{ id: WorkflowStepId; label: string }>;

type WorkflowStatus =
  | WorkflowStepId
  | MatchStatus
  | ArticleStatus
  | AssetStatus
  | PublishingStatus
  | "not_started"
  | "ready";

const workflowOrder = workflowSteps.map((step) => step.id);

const statusToNextStep: Partial<Record<WorkflowStatus, WorkflowStepId>> = {
  approved: "atomiser",
  atomising: "atomiser",
  dashboard: "match_intake",
  draft: "qa_article",
  drafting: "editor",
  held: "qa_asset",
  in_review: "qa_article",
  intake: "shepherd",
  interpreting: "shepherd",
  needs_revision: "editor",
  not_started: "match_intake",
  published: "publishing",
  qa: "qa_article",
  queued: "publishing",
  ready: "publishing",
  reviewed: "scorecard",
  scheduled: "publishing",
};

export function getMatchById(matchId: string) {
  return matches.find((match) => match.id === matchId);
}

export function getArticleById(articleId: string) {
  return articles.find((article) => article.id === articleId);
}

export function getArticlesByMatchId(matchId: string) {
  return articles.filter((article) => article.matchId === matchId);
}

export function getAssetsByArticleId(articleId: string) {
  return assets.filter((asset) => asset.sourceArticleId === articleId);
}

export function getAssetsByMatchId(matchId: string) {
  return assets.filter((asset) => asset.matchId === matchId);
}

export function getPublishingItemsByDate(date: string | Date) {
  const targetDate = normaliseDate(date);

  return publishingItems.filter(
    (item) => normaliseDate(item.publishAt) === targetDate,
  );
}

export function getScorecardByMatchId(matchId: string) {
  return scorecardItems.find((scorecard) => scorecard.matchId === matchId);
}

export function getNextWorkflowStep(currentStatus: WorkflowStatus) {
  if (statusToNextStep[currentStatus]) {
    return statusToNextStep[currentStatus];
  }

  const currentIndex = workflowOrder.indexOf(currentStatus as WorkflowStepId);

  if (currentIndex >= 0 && currentIndex < workflowOrder.length - 1) {
    return workflowOrder[currentIndex + 1];
  }

  return "scorecard";
}

export function getWorkflowRouteForStatus(
  currentStatus: WorkflowStatus,
  matchId?: string,
) {
  return getRouteForWorkflowStep(getNextWorkflowStep(currentStatus), matchId);
}

export function getPrimaryArticleForMatch(matchId: string): Article | undefined {
  return getArticlesByMatchId(matchId)[0];
}

function normaliseDate(date: string | Date) {
  return new Date(date).toISOString().slice(0, 10);
}

export { getRouteForWorkflowStep };
