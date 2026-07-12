import {
  deleteSocialAsset,
  getAssetsByMatchId,
  getMatchById,
  getPublishingItemsByMatchId,
  loadMatchRecords,
  saveMatchRecord,
  saveShepherdInterpretation,
  saveSocialAsset,
  updateMatchById,
  updateSocialAsset,
  type ArticleBrief,
  type ArticleDraft,
  type ArticleSourceObject,
  type MatchRecord,
  type ShepherdInterpretationRecord,
  type SocialAsset,
  type WorkflowPublishingItem,
} from "@/lib/masterWorkflow";
import { deleteMatchAndRelations } from "@/lib/services/matchDeletionService";
import { onlineResearchService } from "@/lib/services/onlineResearchService";
import { matchIntelligenceSnapshotService } from "@/lib/services/matchIntelligenceService";
import { angleSelectionService } from "@/lib/services/angleSelectionService";
import { outputMemoryService } from "@/lib/services/outputMemoryService";

export const appStorageService = {
  deleteMatchAndRelations,
  deleteSocialAsset,
  getArticleBrief(matchId: string) {
    return getMatchById(matchId)?.articleBrief;
  },
  getArticleDraft(matchId: string) {
    return getMatchById(matchId)?.articleDraft;
  },
  getArticleSourceObject(matchId: string) {
    return getMatchById(matchId)?.articleSourceObject;
  },
  getMatchById,
  getMatchIntelligenceSnapshot(matchId: string) {
    return matchIntelligenceSnapshotService.getMatchIntelligenceSnapshot(matchId);
  },
  getMatchEnrichment(matchId: string) {
    return getMatchById(matchId)?.aiEnrichment;
  },
  getMatches() {
    return loadMatchRecords();
  },
  getPublishingItems(matchId: string) {
    return getPublishingItemsByMatchId(matchId);
  },
  getQAItems(matchId: string) {
    return getAssetsByMatchId(matchId).filter((asset) => asset.qaStatus === "unchecked" || asset.qaStatus === "needs_revision");
  },
  getShepherdInterpretation(matchId: string) {
    return getMatchById(matchId)?.shepherdData;
  },
  getOnlineResearchSnapshot(matchId: string) {
    return getMatchById(matchId)?.onlineResearchSnapshot;
  },
  getOutputFingerprints(matchId: string) {
    return outputMemoryService.getOutputFingerprints(matchId);
  },
  getSourceFacts: onlineResearchService.getSourceFacts,
  getSocialAssets(matchId: string) {
    return getAssetsByMatchId(matchId);
  },
  saveArticleBrief(matchId: string, articleBrief: ArticleBrief) {
    return updateMatchById(matchId, { articleBrief });
  },
  saveArticleDraft(matchId: string, articleDraft: ArticleDraft) {
    return updateMatchById(matchId, { articleDraft });
  },
  saveArticleSourceObject(matchId: string, articleSourceObject: ArticleSourceObject) {
    return updateMatchById(matchId, { articleSourceObject });
  },
  saveMatch(record: MatchRecord) {
    return saveMatchRecord(record);
  },
  saveMatchEnrichment(matchId: string, enrichment: MatchRecord["aiEnrichment"]) {
    return updateMatchById(matchId, { aiEnrichment: enrichment });
  },
  saveMatchIntelligenceSnapshot: matchIntelligenceSnapshotService.saveMatchIntelligenceSnapshot,
  saveOnlineResearchSnapshot(matchId: string) {
    const record = getMatchById(matchId);
    return record ? onlineResearchService.fetchOnlineResearchSnapshot(record) : undefined;
  },
  savePublishingItem(item: WorkflowPublishingItem) {
    const record = getMatchById(item.matchId);
    if (!record) return undefined;
    return updateMatchById(item.matchId, {
      publishingItems: [
        item,
        ...(record.publishingItems ?? []).filter((current) => current.queueId !== item.queueId),
      ],
    });
  },
  saveQAItem(asset: SocialAsset) {
    return saveSocialAsset(asset.matchId, asset);
  },
  saveShepherdInterpretation,
  selectContentAngle: angleSelectionService.selectContentAngle,
  saveSourceFacts: onlineResearchService.saveSourceFacts,
  saveSocialAsset(asset: SocialAsset) {
    return saveSocialAsset(asset.matchId, asset);
  },
  saveSocialAssets(matchId: string, assets: SocialAsset[]) {
    return assets.map((asset) => saveSocialAsset(matchId, asset));
  },
  updateSocialAsset,
};
