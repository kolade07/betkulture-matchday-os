import {
  getMatchById,
  loadMatchRecords,
  saveMatchRecords,
  type MatchRecord,
} from "@/lib/masterWorkflow";

export type MatchDeletionMode = "archive_only" | "delete_match_keep_assets" | "delete_all_related";

export type MatchDeletionImpact = {
  articleDrafts: number;
  articleSources: number;
  assets: number;
  comments: number;
  matchId: string;
  publishingItems: number;
  qaItems: number;
  reports: number;
  shepherdInterpretations: number;
};

export function loadDeletionImpact(matchId: string): MatchDeletionImpact {
  const record = getMatchById(matchId);
  return {
    articleDrafts: record?.articleDraft || record?.editedArticle || record?.articleBrief ? 1 : 0,
    articleSources: record?.articleSourceObject ? 1 : 0,
    assets: record?.socialAssets?.length ?? 0,
    comments: (record?.socialAssets ?? []).reduce((sum, asset) => sum + (asset.comments?.length ?? 0), 0),
    matchId,
    publishingItems: record?.publishingItems?.length ?? 0,
    qaItems: (record?.socialAssets ?? []).filter((asset) => asset.qaStatus === "unchecked" || asset.qaStatus === "needs_revision").length,
    reports: record?.report ? 1 : 0,
    shepherdInterpretations: record?.shepherdData ? 1 : 0,
  };
}

function archiveMatch(record: MatchRecord) {
  return {
    ...record,
    status: "reported" as const,
    updatedAt: new Date().toISOString(),
  };
}

export function deleteMatchAndRelations(matchId: string, mode: MatchDeletionMode = "delete_all_related") {
  const records = loadMatchRecords();
  const record = records.find((item) => item.matchId === matchId);
  if (!record) {
    throw new Error("Match record could not be found.");
  }

  if (mode === "archive_only") {
    saveMatchRecords(records.map((item) => item.matchId === matchId ? archiveMatch(item) : item));
    return { deleted: false, impact: loadDeletionImpact(matchId), mode };
  }

  if (mode === "delete_match_keep_assets") {
    saveMatchRecords(records.filter((item) => item.matchId !== matchId));
    return { deleted: true, impact: loadDeletionImpact(matchId), mode };
  }

  saveMatchRecords(records.filter((item) => item.matchId !== matchId));
  return { deleted: true, impact: loadDeletionImpact(matchId), mode };
}

export const matchDeletionService = {
  archiveMatch(matchId: string) {
    return deleteMatchAndRelations(matchId, "archive_only");
  },
  confirmDeleteMatch(matchId: string) {
    return deleteMatchAndRelations(matchId, "delete_all_related");
  },
  deleteMatchAndRelations,
  loadDeletionImpact,
};
