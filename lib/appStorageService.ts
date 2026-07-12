"use client";

import { getAccount, saveAccount, type AccountState } from "@/hooks/useAccount";
import {
  getAssetsByMatchId,
  getMatchById,
  getPublishingItemsByMatchId,
  loadMatchRecords,
  saveMatchRecord,
  saveMatchRecords,
  saveShepherdInterpretation as persistShepherdInterpretation,
  updateMatchById,
  updateSocialAsset,
  type ArticleBrief,
  type ArticleDraft,
  type MatchRecord,
  type ShepherdInterpretationRecord,
  type SocialAsset,
  type WorkflowPublishingItem,
} from "@/lib/masterWorkflow";

const settingsKey = "betkulture.settings";

export const appStorageService = {
  deleteMatch(matchId: string) {
    return saveMatchRecords(loadMatchRecords().filter((record) => record.matchId !== matchId));
  },
  getAccount,
  getArticleBrief(matchId: string) {
    return getMatchById(matchId)?.articleBrief;
  },
  getArticleDraft(matchId: string) {
    return getMatchById(matchId)?.articleDraft;
  },
  getMatchById,
  getMatches: loadMatchRecords,
  getPublishingItems: getPublishingItemsByMatchId,
  getQAItems(matchId?: string) {
    return loadMatchRecords()
      .filter((record) => !matchId || record.matchId === matchId)
      .flatMap((record) => (record.socialAssets ?? []).filter((asset) => ["unchecked", "needs_revision"].includes(asset.qaStatus)));
  },
  getSettings() {
    try {
      return JSON.parse(window.localStorage.getItem(settingsKey) ?? "{}") as Record<string, unknown>;
    } catch {
      return {};
    }
  },
  getShepherdInterpretation(matchId: string) {
    return getMatchById(matchId)?.shepherdData;
  },
  getSocialAssets: getAssetsByMatchId,
  removeQAItem(assetId: string) {
    return updateSocialAsset(assetId, { qaStatus: "removed_from_review" });
  },
  saveAccount(account: AccountState) {
    return saveAccount(account);
  },
  saveArticleBrief(matchId: string, articleBrief: ArticleBrief) {
    return updateMatchById(matchId, { articleBrief });
  },
  saveArticleDraft(matchId: string, articleDraft: ArticleDraft) {
    return updateMatchById(matchId, { articleDraft });
  },
  saveMatch(record: MatchRecord) {
    return saveMatchRecord(record);
  },
  savePublishingItem(item: WorkflowPublishingItem) {
    const record = getMatchById(item.matchId);
    if (!record) return undefined;
    const publishingItems = [
      item,
      ...(record.publishingItems ?? []).filter((queueItem) => queueItem.queueId !== item.queueId),
    ];
    return updateMatchById(item.matchId, { publishingItems });
  },
  saveQAItem(asset: SocialAsset) {
    return updateSocialAsset(asset.assetId, asset);
  },
  saveSettings(settings: Record<string, unknown>) {
    window.localStorage.setItem(settingsKey, JSON.stringify(settings));
    return settings;
  },
  saveShepherdInterpretation(matchId: string, data: ShepherdInterpretationRecord) {
    return persistShepherdInterpretation(matchId, data);
  },
  saveSocialAsset(asset: SocialAsset) {
    return updateSocialAsset(asset.assetId, asset);
  },
  updatePublishingItem(queueId: string, updates: Partial<WorkflowPublishingItem>) {
    const record = loadMatchRecords().find((item) => item.publishingItems?.some((queueItem) => queueItem.queueId === queueId));
    if (!record) return undefined;
    return updateMatchById(record.matchId, {
      publishingItems: (record.publishingItems ?? []).map((item) =>
        item.queueId === queueId ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item,
      ),
    });
  },
  updateSocialAsset,
};
