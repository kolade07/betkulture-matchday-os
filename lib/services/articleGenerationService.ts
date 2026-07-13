import {
  getMatchById,
  runSeoArticleChecks,
  updateMatchById,
  type ArticleBrief,
  type ArticleDraft,
  type MatchRecord,
  type SourceMap,
} from "@/lib/masterWorkflow";
import { contextRetrievalService, type ContextDocument } from "@/lib/services/contextRetrievalService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { matchIntelligenceSnapshotService } from "@/lib/services/matchIntelligenceService";
import { outputFingerprintService } from "@/lib/services/outputFingerprintService";
import { outputMemoryService } from "@/lib/services/outputMemoryService";
import { variationGuardService } from "@/lib/services/variationGuardService";

function normaliseSectionId(heading: string) {
  return heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function articleDraftText(articleDraft: ArticleDraft) {
  return [
    articleDraft.title,
    articleDraft.metaDescription,
    articleDraft.h1,
    ...articleDraft.sections.map((section) => `${section.heading}\n${section.body}`),
  ].join("\n\n");
}

function fallbackDraftSourceMap(matchRecord: MatchRecord): SourceMap {
  return {
    articleBriefUsed: Boolean(matchRecord.articleBrief),
    articleSourceObjectUsed: false,
    confidence: "medium",
    liveSourcesUsed: [],
    matchEnrichmentUsed: true,
    matchRecordUsed: true,
    missingSources: matchRecord.articleBrief ? [] : ["ArticleBrief"],
    retrievedContextFiles: [],
    shepherdInterpretationUsed: Boolean(matchRecord.shepherdData),
  };
}

function buildSectionBody(brief: ArticleBrief, matchRecord: MatchRecord, heading: string) {
  const instruction = brief.sectionInstructions.find((section) => section.heading === heading);
  const shepherdRows = matchRecord.shepherdData?.organisedTableRows ?? [];
  const shepherdLine = shepherdRows.length
    ? shepherdRows.map((row) => `${row.outcome} shows ${row.eventOutcome} event outcome, ${row.marketView} market view, and ${row.valueGap} value gap`).join("; ")
    : brief.shepherdSummary;
  const verifyLine = instruction?.factsToVerify.length
    ? `Keep ${instruction.factsToVerify.join(", ")} in the editor's final check list.`
    : "Keep team news and match context in the editor's final check list.";

  switch (heading) {
    case "Opening Read":
      return `${brief.fixture} is a match context story, not a certainty story. The useful read is how ${brief.contentAngle} connects with the Shepherd signal and the football variables still moving around the fixture. For readers in ${matchRecord.userInput.targetGeo}, the value is not a result call; it is a clearer way to read uncertainty before kickoff.`;
    case "Match Frame":
      return `${brief.fixture} sits inside ${matchRecord.userInput.tournament}, ${matchRecord.userInput.round}. The listed kickoff is ${matchRecord.userInput.matchDate} at ${matchRecord.userInput.kickoffTime}, with ${matchRecord.userInput.venue} as the venue. ${verifyLine}`;
    case "Match Context":
      return `${brief.audienceAngle} The preview should frame ${matchRecord.userInput.teamA} vs ${matchRecord.userInput.teamB} through current match context, audience relevance, and the way public perception can lean toward reputation before the football details are checked.`;
    case "Key Battle":
      return `${brief.keyBattle || brief.keyBattleGuidance} The key battle should connect team shape, tempo, and the strongest Shepherd signal (${brief.strongestSignal}) without turning that signal into a prediction.`;
    case "Shepherd Match Angles":
      return `The organised Shepherd table points to ${brief.strongestSignal} as the strongest signal, while ${brief.highestMarketView} carries the highest market view. ${shepherdLine}. This gives the writer a clear editorial path: explain the gap between event outcome, market view, and match-state risk in plain football language.`;
    case "Betting IQ Angle":
      return `${brief.bettingIqConcept} is the education layer here. The article should use ${brief.biggestValueGap} to show how a value gap can create a discussion point, not a guarantee. Readers should understand the difference between a probability signal, market perception, and what actually happens after kickoff.`;
    case "What Could Change The Read?":
      return `${brief.whatCouldChangeTheRead} Team news, tactical setup, rotations, weather, venue conditions, early tempo, and match state can all change how the Shepherd read should be interpreted. ${verifyLine}`;
    case "Betting IQ Lesson":
      return `The Betting IQ lesson is simple: a signal is not a result. ${brief.fixture} should help readers separate probability from prediction, especially when Shepherd event outcome, market view, and public perception are pulling in different directions.`;
    case "Responsible Note":
      return brief.responsibleLanguageGuidance;
    case "Useful Internal Reads":
      return brief.internalLinkTargets.map((link) => `${link.label}: ${link.reason ? `${link.reason} ` : ""}Open ${link.url} for supporting context.`).join("\n");
    default:
      return `${instruction?.purpose ?? "Develop this section from the saved brief."} Use ${instruction?.keywordsToUse.slice(0, 3).join(", ") ?? brief.primaryKeyword} naturally, keep the tone responsible, and stay specific to the football context.`;
  }
}

function getBlockingDraftIssues(issues: string[]) {
  return issues.filter((issue) =>
    /^Blocked phrase:/i.test(issue) ||
    /^Pressure CTA:/i.test(issue) ||
    /^Negative example matched:/i.test(issue) ||
    /^Dummy or irrelevant text matched:/i.test(issue)
  );
}

export function generateArticleDraftFromBrief(
  articleBrief: ArticleBrief,
  retrievedSamples: ContextDocument[] = contextRetrievalService.loadQualitySamplesForStage("article_draft", "article_draft"),
) {
  const matchRecord = getMatchById(articleBrief.matchId);
  if (!matchRecord) {
    throw new Error("MatchRecord is required before generating an article draft.");
  }

  return generateArticleDraftFromSources(articleBrief, matchRecord, retrievedSamples);
}

export function generateArticleDraftFromSources(
  articleBrief: ArticleBrief,
  matchRecord: MatchRecord,
  retrievedSamples: ContextDocument[] = contextRetrievalService.loadQualitySamplesForStage("article_draft", "article_draft"),
) {
  const { snapshot, angle } = matchIntelligenceSnapshotService.ensureMatchIntelligence(matchRecord);
  const previousFingerprints = outputMemoryService.getRecentOutputFingerprints(8);
  const sourceMap: SourceMap = {
    articleBriefUsed: true,
    articleDraftUsed: true,
    articleSourceObjectUsed: false,
    contextFilesUsed: retrievedSamples.map((sample) => sample.path),
    confidence: articleBrief.sourceMap?.confidence ?? (retrievedSamples.length ? "high" : "medium"),
    confidenceScore: snapshot.sourceMap.confidenceScore,
    generatedAt: new Date().toISOString(),
    internalLinksUsed: articleBrief.internalLinkTargets.map((link) => link.url),
    liveSourcesUsed: snapshot.sourceMap.sourceUrlsUsed ?? articleBrief.sourceMap?.liveSourcesUsed ?? [],
    matchEnrichmentUsed: true,
    matchId: matchRecord.matchId,
    matchIntelligenceSnapshotUsed: true,
    matchRecordUsed: true,
    missingContextFiles: [],
    missingSources: [
      ...(articleBrief.sourceMap?.missingSources ?? []),
      ...(retrievedSamples.length ? [] : ["approved article samples"]),
      ...snapshot.factualGaps,
    ],
    negativeExamplesUsed: retrievedSamples.filter((sample) => sample.tags.includes("negative")).map((sample) => sample.path),
    onlineResearchSnapshotUsed: true,
    outputId: `draft-${matchRecord.matchId}`,
    outputType: "article_draft",
    previousOutputFingerprintsChecked: previousFingerprints.map((fingerprint) => fingerprint.fingerprintId),
    retrievedContextFiles: Array.from(new Set([
      ...(articleBrief.sourceMap?.retrievedContextFiles ?? []),
      ...retrievedSamples.map((sample) => sample.path),
    ])),
    qualitySamplesUsed: Array.from(new Set([
      ...(articleBrief.sourceMap?.qualitySamplesUsed ?? []),
      ...retrievedSamples
        .filter((sample) => sample.tags.includes("sample") || sample.tags.includes("pattern") || sample.tags.includes("notes"))
        .map((sample) => sample.path),
    ])),
    selectedContentAngleUsed: Boolean(angle),
    shepherdInterpretationUsed: Boolean(matchRecord.shepherdData),
    sourceFactIdsUsed: snapshot.sourceMap.sourceFactIdsUsed ?? [],
    sourceUrlsUsed: snapshot.sourceMap.sourceUrlsUsed ?? [],
    variationGuardStatus: "pass",
    workflowStage: "article_draft",
  };
  const headings = articleBrief.suggestedOutline.length ? articleBrief.suggestedOutline : articleBrief.recommendedOutline;
  const sections = headings.map((heading) => ({
    body: buildSectionBody(articleBrief, matchRecord, heading)
      .replace(articleBrief.contentAngle, angle?.primaryAngle.title ?? articleBrief.contentAngle),
    heading,
    id: normaliseSectionId(heading),
  }));
  const baseDraft = {
    createdAt: new Date().toISOString(),
    h1: articleBrief.h1,
    internalLinks: articleBrief.internalLinkTargets.map(({ label, url }) => ({ label, url })),
    matchId: articleBrief.matchId,
    metaDescription: articleBrief.metaDescription,
    qaWarnings: [],
    sections,
    slug: articleBrief.urlSlug,
    status: "generated" as const,
    title: articleBrief.seoTitle,
    updatedAt: new Date().toISOString(),
  };
  const draftText = articleDraftText({ ...baseDraft, seoChecks: runSeoArticleChecks(baseDraft) });
  const qualityGate = qualityGateService.gradeOutputWithRubric(draftText, sourceMap, matchRecord);
  const variation = variationGuardService.runVariationGuard({
    body: draftText,
    headline: baseDraft.title,
    hook: sections[0]?.body,
    matchRecord,
    previousFingerprints,
    primaryAngle: angle?.primaryAngle.title,
  });
  const responsible = qualityGateService.checkResponsibleLanguage(draftText);
  const dummy = qualityGateService.checkNoDummyText(draftText, matchRecord);
  const issues = [
    ...qualityGate.issues,
    ...responsible.blockedPhrases.map((phrase) => `Blocked phrase: ${phrase}`),
    ...dummy.issues,
    ...variation.recommendedVariationFixes,
  ];
  const blockingIssues = getBlockingDraftIssues(issues);
  const groundedDraft: ArticleDraft = {
    ...baseDraft,
    qualityGate: {
      ...qualityGate,
      issues,
      passed: blockingIssues.length === 0 && variation.status !== "block",
      shouldRegenerate: blockingIssues.length > 0 || variation.status === "block",
    },
    qualityScore: qualityGate.score,
    qaWarnings: [...responsible.blockedPhrases, ...responsible.pressureCtas],
    seoChecks: runSeoArticleChecks(baseDraft),
    sourceMap: { ...sourceMap, variationGuardStatus: variation.status },
  };

  if (blockingIssues.length > 0 || variation.status === "block") {
    throw new Error(blockingIssues[0] ?? variation.recommendedVariationFixes[0] ?? "Variation guard blocked this draft as too generic.");
  }

  outputMemoryService.saveOutputFingerprint(outputFingerprintService.createOutputFingerprint({
    body: draftText,
    headline: groundedDraft.title,
    matchRecord: { ...matchRecord, matchIntelligenceSnapshot: snapshot, selectedContentAngle: angle },
    outputId: groundedDraft.slug,
    outputType: "article_draft",
  }));

  updateMatchById(matchRecord.matchId, {
    articleDraft: groundedDraft,
    status: "article_generated",
  });

  return groundedDraft;
}

export function runArticleGenerationEngine(matchRecord: MatchRecord) {
  if (!matchRecord.articleBrief) {
    throw new Error("Create an ArticleBrief before generating an article draft.");
  }
  return generateArticleDraftFromBrief(matchRecord.articleBrief);
}

export const articleGenerationService = {
  generateArticleDraftFromBrief,
  generateArticleDraftFromSources,
  runArticleGenerationEngine,
  validateArticleDraft(draft: ArticleDraft, matchRecord: MatchRecord) {
    return qualityGateService.gradeOutputWithRubric(articleDraftText(draft), draft.sourceMap ?? fallbackDraftSourceMap(matchRecord), matchRecord);
  },
};
