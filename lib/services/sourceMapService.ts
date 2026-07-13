import type {
  AIIntelligenceBrief,
  ArticleBrief,
  ArticleDraft,
  ArticleSourceObject,
  LiveDataBundle,
  MatchRecord,
  SourceMap,
} from "@/lib/masterWorkflow";
import { sourceValidationService } from "@/lib/services/sourceValidationService";
import type { ContextDocument } from "@/lib/services/contextRetrievalService";

export function createSourceMap({
  aiIntelligenceBrief,
  articleBrief,
  articleDraft,
  articleSourceObject,
  contextBundle = [],
  liveDataBundle,
  matchRecord,
  outputId,
  outputType,
  platform,
  workflowStage,
}: {
  aiIntelligenceBrief?: AIIntelligenceBrief;
  articleBrief?: ArticleBrief;
  articleDraft?: ArticleDraft;
  articleSourceObject?: ArticleSourceObject;
  contextBundle?: ContextDocument[];
  liveDataBundle: LiveDataBundle;
  matchRecord: MatchRecord;
  outputId: string;
  outputType: string;
  platform?: string;
  workflowStage: string;
}): SourceMap {
  const freshness = sourceValidationService.summarizeFreshness(liveDataBundle.sources);
  const liveSourcesUsed = liveDataBundle.sources.map((source) => source.url);
  return {
    aiIntelligenceBriefId: aiIntelligenceBrief?.briefId,
    aiIntelligenceBriefUsed: Boolean(aiIntelligenceBrief),
    articleBriefUsed: Boolean(articleBrief),
    articleDraftUsed: Boolean(articleDraft),
    articleSourceObjectUsed: Boolean(articleSourceObject),
    apiSourcesUsed: liveDataBundle.sources.filter((source) => source.sourceType === "data_provider").map((source) => source.url),
    confidence: liveDataBundle.confidence >= 76 ? "high" : liveDataBundle.confidence >= 48 ? "medium" : "low",
    confidenceScore: liveDataBundle.confidence,
    contextFilesUsed: contextBundle.map((document) => document.path),
    evidenceSnapshotId: liveDataBundle.evidenceSnapshotId,
    evidenceSnapshotUsed: Boolean(liveDataBundle.evidenceSnapshotId),
    generatedAt: new Date().toISOString(),
    internalLinksUsed: articleBrief?.internalLinkTargets.map((link) => link.url) ?? matchRecord.aiEnrichment.internalLinkTargets.map((link) => link.url),
    liveDataBundleId: liveDataBundle.bundleId,
    liveResearchUsed: true,
    liveSourcesUsed,
    matchEnrichmentUsed: true,
    matchId: matchRecord.matchId,
    matchIntelligenceSnapshotUsed: Boolean(matchRecord.matchIntelligenceSnapshot),
    matchRecordUsed: true,
    manualOverrides: [],
    manualSourcesUsed: liveDataBundle.sources.filter((source) => source.sourceType === "user_provided").map((source) => source.url),
    missingContextFiles: [],
    missingFacts: liveDataBundle.missingFacts,
    missingSources: liveDataBundle.sourceChecksNeeded,
    negativeExamplesUsed: contextBundle.filter((document) => document.tags.includes("negative")).map((document) => document.path),
    onlineResearchSnapshotUsed: Boolean(matchRecord.onlineResearchSnapshot),
    outputId,
    outputType,
    platform,
    qualitySamplesUsed: contextBundle
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path),
    retrievedContextFiles: contextBundle.map((document) => document.path),
    selectedContentAngleUsed: Boolean(matchRecord.selectedContentAngle),
    shepherdInterpretationUsed: Boolean(matchRecord.shepherdData),
    scrapedSourcesUsed: liveDataBundle.sources.filter((source) => ["news", "official", "rss", "sitemap", "search_result"].includes(source.sourceType)).map((source) => source.url),
    sourceConflicts: liveDataBundle.conflicts,
    sourceFreshnessStatus: freshness,
    sourceUrlsUsed: liveDataBundle.sources.map((source) => source.url),
    workflowStage,
  };
}

export const sourceMapService = {
  createSourceMap,
};
