"use client";

import {
  getMatchById,
  loadMatchRecords,
  saveMatchRecords,
  type MatchRecord,
  type SocialAsset,
  type WorkflowPublishingItem,
} from "@/lib/masterWorkflow";
import { getMatchNextAction } from "@/hooks/useMatchNextAction";
import { getWorkflowRoute } from "@/lib/workflowNavigation";

export type MatchWorkflowStage =
  | "intake"
  | "match_record_saved"
  | "shepherd_needed"
  | "shepherd_interpreted"
  | "brief_needed"
  | "brief_generated"
  | "article_needed"
  | "article_imported"
  | "atomisation_needed"
  | "assets_generated"
  | "qa_needed"
  | "publishing_ready"
  | "scheduled"
  | "reported";

export type WorkflowObjectType =
  | "match"
  | "shepherd"
  | "articleBrief"
  | "articleSource"
  | "socialAsset"
  | "qaItem"
  | "publishingItem"
  | "report";

export type MatchWorkflowState = {
  availableActions: Array<{ label: string; route: string }>;
  blockedActions: Array<{ label: string; reason: string }>;
  completedSteps: string[];
  currentStage: MatchWorkflowStage;
  matchId: string;
  missingSteps: string[];
  nextBestAction: string;
  nextBestRoute: string;
  readinessScore: number;
  warnings: string[];
};

function hasAssetsInQa(assets: SocialAsset[]) {
  return assets.some((asset) => ["unchecked", "needs_revision"].includes(asset.qaStatus));
}

function hasPublishingItems(items: WorkflowPublishingItem[]) {
  return items.length > 0;
}

export function getRelatedObjects(matchId: string) {
  const match = getMatchById(matchId);

  return {
    articleBrief: match?.articleBrief,
    articleDraft: match?.articleDraft,
    articleSourceObject: match?.articleSourceObject,
    editedArticle: match?.editedArticle,
    match,
    publishingItems: match?.publishingItems ?? [],
    report: match?.report,
    shepherdData: match?.shepherdData,
    socialAssets: match?.socialAssets ?? [],
  };
}

export function getMatchWorkflowState(matchOrId: MatchRecord | string): MatchWorkflowState | undefined {
  const match = typeof matchOrId === "string" ? getMatchById(matchOrId) : matchOrId;
  if (!match) return undefined;

  const related = getRelatedObjects(match.matchId);
  const socialAssets = related.socialAssets;
  const publishingItems = related.publishingItems;
  const completedSteps = [
    "match_record_saved",
    related.shepherdData ? "shepherd_interpreted" : "",
    related.articleBrief ? "brief_generated" : "",
    related.editedArticle || related.articleSourceObject ? "article_imported" : related.articleDraft ? "article_draft_generated" : "",
    socialAssets.length > 0 ? "assets_generated" : "",
    hasAssetsInQa(socialAssets) ? "qa_needed" : "",
    hasPublishingItems(publishingItems) ? "publishing_ready" : "",
    publishingItems.some((item) => item.status === "scheduled") ? "scheduled" : "",
    related.report ? "reported" : "",
  ].filter(Boolean);
  const missingSteps = [
    !related.shepherdData ? "shepherd_interpretation" : "",
    !related.articleBrief ? "article_brief" : "",
    !(related.editedArticle || related.articleSourceObject) ? "article_source_object" : "",
    socialAssets.length === 0 ? "social_assets" : "",
    !hasPublishingItems(publishingItems) ? "publishing_queue" : "",
    !related.report ? "production_report" : "",
  ].filter(Boolean);

  let currentStage: MatchWorkflowStage = "match_record_saved";
  if (!related.shepherdData) currentStage = "shepherd_needed";
  else if (!related.articleBrief) currentStage = "brief_needed";
  else if (!(related.editedArticle || related.articleSourceObject || related.articleDraft)) currentStage = "article_needed";
  else if (socialAssets.length === 0) currentStage = "atomisation_needed";
  else if (hasAssetsInQa(socialAssets)) currentStage = "qa_needed";
  else if (hasPublishingItems(publishingItems)) currentStage = publishingItems.some((item) => item.status === "scheduled") ? "scheduled" : "publishing_ready";
  if (related.report || match.status === "reported") currentStage = "reported";

  const next = getMatchNextAction(match, socialAssets, [], publishingItems);
  const warnings = [
    !related.shepherdData ? "Shepherd interpretation is still required before a strong article brief." : "",
    socialAssets.some((asset) => asset.qaStatus === "needs_revision") ? "One or more assets need QA revision." : "",
    publishingItems.some((item) => item.hubSpotStatus === "ready_for_sync") ? "Publishing items are ready for HubSpot sync when connected." : "",
  ].filter(Boolean);
  const readinessScore = Math.min(100, completedSteps.length * 12 + (warnings.length ? 0 : 10));

  return {
    availableActions: [
      { label: "View Record", route: getWorkflowRoute(match.matchId, "matchRecord") },
      { label: "Open Shepherd Step", route: getWorkflowRoute(match.matchId, "shepherd") },
      { label: "Open Article", route: getWorkflowRoute(match.matchId, "article") },
      { label: "Open Atomiser", route: getWorkflowRoute(match.matchId, "atomiser") },
      { label: "Open QA", route: getWorkflowRoute(match.matchId, "qa") },
      { label: "Open Publishing", route: getWorkflowRoute(match.matchId, "publishing") },
      { label: "Open Report", route: getWorkflowRoute(match.matchId, "report") },
    ],
    blockedActions: [
      ...(!related.shepherdData ? [{ label: "Create Article", reason: "Shepherd interpretation is missing." }] : []),
      ...(!(related.editedArticle || related.articleSourceObject || related.articleDraft) ? [{ label: "Generate Assets", reason: "Article source is missing." }] : []),
      ...(socialAssets.length === 0 ? [{ label: "QA Review", reason: "No social assets have been generated." }] : []),
    ],
    completedSteps,
    currentStage,
    matchId: match.matchId,
    missingSteps,
    nextBestAction: next.label,
    nextBestRoute: next.route,
    readinessScore,
    warnings,
  };
}

export function validateWorkflowObject(type: WorkflowObjectType, object: unknown) {
  const value = object as Record<string, unknown> | undefined;
  if (!value) return { ok: false, reason: `${type} is missing.` };
  if (type !== "match" && typeof value.matchId !== "string") {
    return { ok: false, reason: `${type} must include matchId.` };
  }
  if (type === "match" && typeof value.matchId !== "string") {
    return { ok: false, reason: "Match record must include matchId." };
  }
  if (type === "socialAsset" && typeof value.assetId !== "string") {
    return { ok: false, reason: "Social asset must include assetId." };
  }
  if (type === "publishingItem" && typeof value.assetId !== "string") {
    return { ok: false, reason: "Publishing item must include assetId." };
  }
  return { ok: true };
}

export function archiveMatch(matchId: string) {
  const records = loadMatchRecords();
  const archivedAt = new Date().toISOString();
  const next = records.map((record) =>
    record.matchId === matchId
      ? { ...record, status: "reported" as const, updatedAt: archivedAt }
      : record,
  );
  return saveMatchRecords(next);
}

export function deleteMatchAndRelations(
  matchId: string,
  mode: "archive_only" | "delete_match_keep_assets" | "delete_all_related",
) {
  if (mode === "archive_only") return archiveMatch(matchId);
  const records = loadMatchRecords();
  if (mode === "delete_all_related") {
    return saveMatchRecords(records.filter((record) => record.matchId !== matchId));
  }
  return saveMatchRecords(records.map((record) =>
    record.matchId === matchId
      ? { ...record, shepherdData: undefined, articleBrief: undefined, articleDraft: undefined, editedArticle: undefined, report: undefined, updatedAt: new Date().toISOString() }
      : record,
  ));
}

export const workflowIntelligenceService = {
  archiveMatch,
  deleteMatchAndRelations,
  getMatchWorkflowState,
  getRelatedObjects,
  validateWorkflowObject,
};
