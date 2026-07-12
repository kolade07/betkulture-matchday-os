import {
  generateArticleBrief,
  updateMatchById,
  type ArticleBrief,
  type MatchRecord,
  type SourceMap,
  type ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { contextRetrievalService, type ContextDocument } from "@/lib/services/contextRetrievalService";
import { liveContextService } from "@/lib/services/liveContextService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { matchIntelligenceSnapshotService } from "@/lib/services/matchIntelligenceService";
import { outputFingerprintService } from "@/lib/services/outputFingerprintService";
import { outputMemoryService } from "@/lib/services/outputMemoryService";
import { variationGuardService } from "@/lib/services/variationGuardService";

function fallbackBriefSourceMap(brief: ArticleBrief): SourceMap {
  return brief.sourceMap ?? {
    articleBriefUsed: true,
    articleSourceObjectUsed: false,
    confidence: "low",
    liveSourcesUsed: [],
    matchEnrichmentUsed: false,
    matchRecordUsed: Boolean(brief.matchId),
    missingSources: ["original brief source map"],
    retrievedContextFiles: [],
    shepherdInterpretationUsed: false,
  };
}

export function runSeoBriefEngine(
  matchRecord: MatchRecord,
  shepherdInterpretation?: ShepherdInterpretationRecord,
  retrievedContext: ContextDocument[] = contextRetrievalService.loadQualitySamplesForStage("article_brief", "article_brief"),
) {
  if (!shepherdInterpretation) {
    throw new Error("Create Shepherd interpretation before generating an SEO article brief.");
  }

  const sourceChecks = liveContextService.createSourceCheckList(matchRecord);
  const { snapshot, angle } = matchIntelligenceSnapshotService.ensureMatchIntelligence(matchRecord);
  const sourceFacts = snapshot.sourceMap.sourceFactIdsUsed ?? [];
  const sourceUrls = snapshot.sourceMap.sourceUrlsUsed ?? [];
  const previousFingerprints = outputMemoryService.getRecentOutputFingerprints(8);
  const selectedAngle = angle ?? matchRecord.selectedContentAngle;
  const sourceMap: SourceMap = {
    articleBriefUsed: false,
    articleSourceObjectUsed: false,
    contextFilesUsed: retrievedContext.map((document) => document.path),
    confidence: retrievedContext.length && shepherdInterpretation.interpretedRows.length ? "high" : "medium",
    confidenceScore: snapshot.sourceMap.confidenceScore,
    generatedAt: new Date().toISOString(),
    internalLinksUsed: matchRecord.aiEnrichment.internalLinkTargets.map((link) => link.url),
    liveSourcesUsed: sourceUrls,
    matchEnrichmentUsed: true,
    matchId: matchRecord.matchId,
    matchIntelligenceSnapshotUsed: true,
    matchRecordUsed: true,
    missingContextFiles: [],
    missingSources: [
      ...(retrievedContext.length ? [] : ["retrieved context"]),
      ...(shepherdInterpretation.interpretedRows.length ? [] : ["Shepherd interpretation rows"]),
      ...snapshot.factualGaps,
    ],
    negativeExamplesUsed: retrievedContext.filter((document) => document.tags.includes("negative")).map((document) => document.path),
    onlineResearchSnapshotUsed: true,
    outputId: `brief-${matchRecord.matchId}`,
    outputType: "article_brief",
    previousOutputFingerprintsChecked: previousFingerprints.map((fingerprint) => fingerprint.fingerprintId),
    qualitySamplesUsed: retrievedContext
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path),
    retrievedContextFiles: retrievedContext.map((document) => document.path),
    selectedContentAngleUsed: Boolean(selectedAngle),
    shepherdInterpretationUsed: true,
    sourceFactIdsUsed: sourceFacts,
    sourceUrlsUsed: sourceUrls,
    variationGuardStatus: "pass",
    workflowStage: "article_brief",
  };
  const baseBrief = generateArticleBrief(matchRecord, shepherdInterpretation);
  const articleBrief: ArticleBrief = {
    ...baseBrief,
    contentAngle: selectedAngle?.primaryAngle.title ?? baseBrief.contentAngle,
    keyBattle: snapshot.contentAngles.tacticalAngle,
    matchContext: `${baseBrief.matchContext} ${snapshot.matchSpecificTensions[0]}`,
    nigerianAfricanRelevance: snapshot.localAudienceContext.africanRelevance,
    shepherdSummary: snapshot.shepherdContext.plainEnglishRead,
    sourceChecks: Array.from(new Set([...baseBrief.sourceChecks, ...sourceChecks])),
    sourceMap,
    whatCouldChangeTheRead: snapshot.shepherdContext.uncertaintyNote,
  };
  const fingerprint = outputFingerprintService.createOutputFingerprint({
    body: articleBriefQualityText(articleBrief),
    headline: articleBrief.seoTitle,
    matchRecord: { ...matchRecord, matchIntelligenceSnapshot: snapshot, selectedContentAngle: selectedAngle },
    outputId: articleBrief.briefId,
    outputType: "article_brief",
  });
  const variation = variationGuardService.runVariationGuard({
    body: articleBriefQualityText(articleBrief),
    headline: articleBrief.seoTitle,
    hook: articleBrief.h1,
    matchRecord,
    previousFingerprints,
    primaryAngle: selectedAngle?.primaryAngle.title,
  });
  articleBrief.sourceMap = { ...sourceMap, variationGuardStatus: variation.status };
  const qualityGate = qualityGateService.gradeOutputWithRubric(articleBriefQualityText(articleBrief), sourceMap, matchRecord);
  articleBrief.qualityGate = {
    ...qualityGate,
    issues: [...qualityGate.issues, ...variation.recommendedVariationFixes],
    passed: qualityGate.passed && variation.status !== "block",
    shouldRegenerate: qualityGate.shouldRegenerate || variation.status === "block",
  };
  outputMemoryService.saveOutputFingerprint(fingerprint);
  return {
    articleBrief,
  };
}

export function articleBriefToMarkdown(brief: ArticleBrief) {
  return [
    `# ${brief.h1}`,
    "",
    `Brief ID: ${brief.briefId}`,
    `Fixture: ${brief.fixture}`,
    `Article type: ${brief.articleType}`,
    `SEO title: ${brief.seoTitle}`,
    `Slug: ${brief.urlSlug}`,
    `Meta description: ${brief.metaDescription}`,
    `Primary keyword: ${brief.primaryKeyword}`,
    "",
    "## Secondary Keywords",
    brief.secondaryKeywords.map((item) => `- ${item}`).join("\n"),
    "",
    "## Semantic Keywords",
    brief.semanticKeywords.map((item) => `- ${item}`).join("\n"),
    "",
    "## Search Intent",
    brief.searchIntent,
    "",
    "## Match Context",
    brief.matchContext,
    "",
    "## Team Context",
    brief.teamContext,
    "",
    "## Audience Angle",
    brief.audienceAngle,
    "",
    "## Shepherd Summary",
    brief.shepherdSummary,
    "",
    "## Key Data Points",
    brief.keyDataPoints.map((item) => `- ${item}`).join("\n"),
    "",
    "## Recommended Outline",
    brief.suggestedOutline.map((item) => `- ${item}`).join("\n"),
    "",
    "## Section Instructions",
    brief.sectionInstructions.map((section) => [
      `### ${section.heading}`,
      `Purpose: ${section.purpose}`,
      `Writing instructions: ${section.writingInstructions}`,
      `Keywords to use: ${section.keywordsToUse.join(", ")}`,
      `Shepherd data to reference: ${section.shepherdDataToReference.join(", ")}`,
      `Facts to verify: ${section.factsToVerify.join(", ")}`,
      `Suggested word count: ${section.suggestedWordCount}`,
      `Tone guidance: ${section.toneGuidance}`,
    ].join("\n")).join("\n\n"),
    "",
    "## Internal Links",
    brief.internalLinkTargets.map((item) => `- ${item.label}: ${item.url}${item.reason ? ` (${item.reason})` : ""}`).join("\n"),
    "",
    "## Source Checks",
    brief.sourceChecks.map((item) => `- ${item}`).join("\n"),
    "",
    "## Responsible Language Guidance",
    brief.responsibleLanguageGuidance,
    "",
    "## What To Avoid",
    brief.whatToAvoid.map((item) => `- ${item}`).join("\n"),
    "",
    "## Atomiser Notes",
    brief.atomiserNotes.map((item) => `- ${item}`).join("\n"),
    "",
    "## Editor Notes",
    brief.editorNotes.map((item) => `- ${item}`).join("\n"),
    "",
    "## Quality Warnings",
    brief.qualityWarnings.map((item) => `- ${item}`).join("\n"),
  ].join("\n");
}

function articleBriefQualityText(brief: ArticleBrief) {
  return [
    `# ${brief.h1}`,
    "",
    `Fixture: ${brief.fixture}`,
    `Article type: ${brief.articleType}`,
    `SEO title: ${brief.seoTitle}`,
    `Meta description: ${brief.metaDescription}`,
    `Primary keyword: ${brief.primaryKeyword}`,
    "",
    "## Search Intent",
    brief.searchIntent,
    "",
    "## Match Context",
    brief.matchContext,
    "",
    "## Team Context",
    brief.teamContext,
    "",
    "## Audience Angle",
    brief.audienceAngle,
    "",
    "## Shepherd Summary",
    brief.shepherdSummary,
    "",
    "## Key Data Points",
    brief.keyDataPoints.map((item) => `- ${item}`).join("\n"),
    "",
    "## Section Instructions",
    brief.sectionInstructions.map((section) => [
      `### ${section.heading}`,
      `Purpose: ${section.purpose}`,
      `Writing instructions: ${section.writingInstructions}`,
      `Tone guidance: ${section.toneGuidance}`,
    ].join("\n")).join("\n\n"),
    "",
    "## Responsible Language Guidance",
    brief.responsibleLanguageGuidance,
  ].join("\n");
}

function getBlockingBriefIssues(issues: string[]) {
  return issues.filter((issue) =>
    /^Blocked phrase:/i.test(issue) ||
    /^Pressure CTA:/i.test(issue) ||
    /^Negative example matched:/i.test(issue) ||
    /^Dummy or irrelevant text matched:/i.test(issue)
  );
}

export function downloadArticleBrief(brief: ArticleBrief, format: "md" | "txt" = "md") {
  const body = articleBriefToMarkdown(brief);
  const mime = format === "md" ? "text/markdown" : "text/plain";
  const url = `data:${mime};charset=utf-8,${encodeURIComponent(body)}`;
  const link = document.createElement("a");
  link.href = url;
  link.download = `${brief.urlSlug || brief.matchId}-brief.${format}`;
  link.click();
  return url;
}

export const seoBriefService = {
  downloadBrief: downloadArticleBrief,
  downloadArticleBrief,
  runSeoBriefEngine,
  createBrief: runSeoBriefEngine,
  validateBrief(brief: ArticleBrief) {
    return qualityGateService.gradeOutputWithRubric(articleBriefQualityText(brief), fallbackBriefSourceMap(brief));
  },
  scoreBriefQuality(brief: ArticleBrief) {
    return qualityGateService.gradeOutputWithRubric(articleBriefQualityText(brief), fallbackBriefSourceMap(brief)).score;
  },
  saveBriefAndDraft(matchRecord: MatchRecord, shepherdInterpretation?: ShepherdInterpretationRecord) {
    const { articleBrief } = runSeoBriefEngine(matchRecord, shepherdInterpretation);
    const blockingIssues = getBlockingBriefIssues(articleBrief.qualityGate?.issues ?? []);
    if (blockingIssues.length > 0) {
      throw new Error(blockingIssues[0]);
    }
    articleBrief.qualityGate = {
      issues: articleBrief.qualityGate?.issues ?? [],
      passed: true,
      score: articleBrief.qualityGate?.score ?? 80,
      shouldRegenerate: false,
      suggestedFixes: articleBrief.qualityGate?.suggestedFixes ?? [],
    };
    updateMatchById(matchRecord.matchId, {
      articleBrief,
      articleDraft: undefined,
      status: "article_generated",
    });
    return { articleBrief };
  },
};
