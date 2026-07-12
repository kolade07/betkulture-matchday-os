"use client";

import { useMemo } from "react";
import type { MatchRecord, SocialAsset, WorkflowPublishingItem } from "@/lib/masterWorkflow";
import { getWorkflowRoute } from "@/lib/workflowNavigation";

export type MatchNextAction = {
  label: "Shepherd" | "Article" | "Atomise" | "QA Review" | "Publishing";
  route: string;
  statusReason: string;
};

export function getMatchNextAction(
  matchRecord: MatchRecord,
  socialAssets: SocialAsset[] = matchRecord.socialAssets ?? [],
  _qaItems: unknown[] = [],
  publishingItems: WorkflowPublishingItem[] = matchRecord.publishingItems ?? [],
): MatchNextAction {
  const queuedAssetIds = new Set(publishingItems.map((item) => item.assetId));
  const unqueuedAssets = socialAssets.filter((asset) => !queuedAssetIds.has(asset.assetId));

  if (unqueuedAssets.length > 0) {
    return {
      label: "QA Review",
      route: getWorkflowRoute(matchRecord.matchId, "qa"),
      statusReason: "Generated media assets still need QA before publishing handoff.",
    };
  }

  if (publishingItems.length > 0) {
    return {
      label: "Publishing",
      route: getWorkflowRoute(matchRecord.matchId, "publishing"),
      statusReason: "Media assets have publishing queue records.",
    };
  }

  if ((matchRecord.editedArticle || matchRecord.articleSourceObject || matchRecord.articleDraft) && socialAssets.length === 0) {
    return {
      label: "Atomise",
      route: getWorkflowRoute(matchRecord.matchId, "atomiser"),
      statusReason: "An article exists and is ready to turn into platform assets.",
    };
  }

  if (matchRecord.shepherdData && !matchRecord.articleDraft && !matchRecord.editedArticle) {
    return {
      label: "Article",
      route: getWorkflowRoute(matchRecord.matchId, "article"),
      statusReason: "Shepherd interpretation exists and article creation is next.",
    };
  }

  return {
    label: "Shepherd",
    route: getWorkflowRoute(matchRecord.matchId, "shepherd"),
    statusReason: "The match needs Shepherd interpretation before article creation.",
  };
}

export function useMatchNextAction(matchRecord: MatchRecord) {
  return useMemo(() => getMatchNextAction(matchRecord), [matchRecord]);
}
