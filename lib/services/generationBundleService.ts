import type {
  AIIntelligenceBrief,
  ArticleBrief,
  ArticleSourceObject,
  EvidenceSnapshot,
  MatchRecord,
  ResearchPurpose,
  ShepherdInterpretationRecord,
  SocialAsset,
  SourceMap,
} from "@/lib/masterWorkflow";
import type { ContextDocument } from "@/lib/services/contextRetrievalService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

export type GenerationBundle = {
  aiIntelligenceBrief: AIIntelligenceBrief;
  articleBrief?: ArticleBrief;
  articleSourceObject?: ArticleSourceObject;
  contextRules: ContextDocument[];
  evidenceSnapshot: EvidenceSnapshot;
  matchRecord: MatchRecord;
  shepherdInterpretation?: ShepherdInterpretationRecord;
  sourceMap?: SourceMap;
};

type BuildGenerationBundleInput = {
  aiIntelligenceBrief?: AIIntelligenceBrief;
  articleBrief?: ArticleBrief;
  articleSourceObject?: ArticleSourceObject;
  contextRules?: ContextDocument[];
  evidenceSnapshot?: EvidenceSnapshot;
  matchRecord: MatchRecord;
  outputType: ResearchPurpose | "article_brief" | "article_draft" | "article_source_object" | "social_asset";
  platform?: SocialAsset["platform"] | string;
  shepherdInterpretation?: ShepherdInterpretationRecord;
  sourceMap?: SourceMap;
};

function contextForOutput(outputType: BuildGenerationBundleInput["outputType"], platform?: string) {
  if (outputType === "article_brief" || outputType === "btg_brief") return contextRetrievalService.loadQualitySamplesForStage("article_brief", "article_brief", platform);
  if (outputType === "article_draft" || outputType === "btg_draft" || outputType === "atg_review") return contextRetrievalService.loadQualitySamplesForStage("article_draft", "article_draft", platform);
  if (outputType === "social_asset") return contextRetrievalService.loadQualitySamplesForStage("social_atomiser", "social_atomiser", platform);
  if (outputType === "qa_review") return contextRetrievalService.loadQualitySamplesForStage("qa_review", "qa_review", platform);
  return contextRetrievalService.loadQualitySamplesForStage(String(outputType), String(outputType), platform);
}

function latestEvidence(matchRecord: MatchRecord) {
  return matchRecord.evidenceSnapshots?.at(-1) ?? matchRecord.liveDataBundles?.at(-1)?.evidenceSnapshot;
}

function latestBrief(matchRecord: MatchRecord) {
  return matchRecord.aiIntelligenceBriefs?.at(-1);
}

export function buildGenerationBundle({
  aiIntelligenceBrief,
  articleBrief,
  articleSourceObject,
  contextRules,
  evidenceSnapshot,
  matchRecord,
  outputType,
  platform,
  shepherdInterpretation,
  sourceMap,
}: BuildGenerationBundleInput): GenerationBundle {
  const resolvedEvidence = evidenceSnapshot ?? latestEvidence(matchRecord);
  const resolvedBrief = aiIntelligenceBrief ?? latestBrief(matchRecord);

  if (!resolvedEvidence) {
    throw new Error("EvidenceSnapshot is required before generating output. Run autonomous research first.");
  }
  if (!resolvedBrief) {
    throw new Error("AIIntelligenceBrief is required before generating output. Run intelligence generation first.");
  }

  return {
    aiIntelligenceBrief: resolvedBrief,
    articleBrief: articleBrief ?? matchRecord.articleBrief,
    articleSourceObject: articleSourceObject ?? matchRecord.articleSourceObject,
    contextRules: contextRules ?? contextForOutput(outputType, platform),
    evidenceSnapshot: resolvedEvidence,
    matchRecord,
    shepherdInterpretation: shepherdInterpretation ?? matchRecord.shepherdData,
    sourceMap,
  };
}

export function assertGenerationReady(bundle: GenerationBundle, outputType: BuildGenerationBundleInput["outputType"]) {
  const missing = [
    bundle.matchRecord ? "" : "MatchRecord",
    bundle.evidenceSnapshot ? "" : "EvidenceSnapshot",
    bundle.aiIntelligenceBrief ? "" : "AIIntelligenceBrief",
    outputType === "article_brief" || outputType === "btg_brief" ? (bundle.shepherdInterpretation ? "" : "ShepherdInterpretation") : "",
    outputType === "social_asset" ? (bundle.articleSourceObject ? "" : "ArticleSourceObject") : "",
  ].filter(Boolean);

  if (missing.length) {
    throw new Error(`Generation blocked. Missing: ${missing.join(", ")}.`);
  }
  if (bundle.evidenceSnapshot.status === "empty" || bundle.evidenceSnapshot.status === "blocked") {
    throw new Error(`Generation blocked. Evidence status is ${bundle.evidenceSnapshot.status}.`);
  }
  if (outputType === "social_asset" && !bundle.articleSourceObject) {
    throw new Error("Send a clean article source object to Atomiser first.");
  }
  return true;
}

export function assertPublishableGenerationReady(bundle: GenerationBundle) {
  assertGenerationReady(bundle, "publishing");
  if (!["source_grounded", "verified"].includes(bundle.evidenceSnapshot.status)) {
    throw new Error("Publishing blocked. Evidence must be source-grounded or verified.");
  }
  if (bundle.evidenceSnapshot.sourceConflicts.length) {
    throw new Error("Publishing blocked. Resolve source conflicts first.");
  }
  if (!bundle.sourceMap) {
    throw new Error("Publishing blocked. SourceMap is required.");
  }
  return true;
}

export function createGenerationDebugLog(bundle: GenerationBundle, outputType: string, platform?: string, qaStatus?: string) {
  const sourceCandidatesFound = bundle.matchRecord.liveDataBundles?.at(-1)?.sourceCandidates?.length ?? 0;
  return {
    articleSourceObjectExists: Boolean(bundle.articleSourceObject),
    contextFilesUsed: bundle.contextRules.map((rule) => rule.path),
    evidenceStatus: bundle.evidenceSnapshot.status,
    factsExtracted: bundle.evidenceSnapshot.extractedFacts.length,
    generationPromptBlocks: ["EVIDENCE SNAPSHOT", "AI INTELLIGENCE BRIEF", "ARTICLE SOURCE OBJECT", "OUTPUT RULES", "TASK"],
    intelligenceBriefExists: Boolean(bundle.aiIntelligenceBrief),
    leakageCheckStatus: bundle.sourceMap?.contextLeakageCheck?.status ?? "not_run",
    mainEditorialAngleExists: Boolean(bundle.aiIntelligenceBrief.mainEditorialAngle),
    matchId: bundle.matchRecord.matchId,
    outputType,
    platform,
    qaStatus,
    sourceCandidatesFound,
    sourcesFetched: bundle.evidenceSnapshot.sources.filter((source) => !["internal", "user_provided"].includes(source.sourceType)).length,
  };
}

export const generationBundleService = {
  assertGenerationReady,
  assertPublishableGenerationReady,
  buildGenerationBundle,
  createGenerationDebugLog,
};
