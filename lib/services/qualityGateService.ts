import {
  runArticleQualityPipeline,
  runResponsibleLanguageCheck,
  runSeoArticleChecks,
  runSocialAssetQualityPipeline,
  type AIIntelligenceBrief,
  type ArticleDraft,
  type ArticleSourceObject,
  type LiveDataBundle,
  type MatchRecord,
  type QualityGateResult,
  type SourceMap,
  type SocialAsset,
  type ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { scanContent } from "@/lib/guardrails";
import { variationGuardService } from "@/lib/services/variationGuardService";
import { sourceGroundingService } from "@/lib/services/sourceGroundingService";
import { factualGapService } from "@/lib/services/factualGapService";
import { sourceValidationService } from "@/lib/services/sourceValidationService";
import { contextLeakageChecker } from "@/lib/services/contextLeakageChecker";

function checkAgainstNegativeExamples(text: string) {
  const patterns = [/sure win/i, /banker/i, /guaranteed profit/i, /stake everything/i, /cannot lose/i, /must-win/i];
  const issues = patterns.filter((pattern) => pattern.test(text)).map((pattern) => `Negative example matched: ${pattern.source}`);
  return { issues, passed: issues.length === 0 };
}

function checkOutputRelevance(text: string, matchRecord: MatchRecord) {
  const teamA = matchRecord.userInput.teamA.toLowerCase();
  const teamB = matchRecord.userInput.teamB.toLowerCase();
  const fixture = matchRecord.aiEnrichment.fixture.toLowerCase();
  const haystack = text.toLowerCase();
  const passed = haystack.includes(teamA) || haystack.includes(teamB) || haystack.includes(fixture);
  return {
    issues: passed ? [] : ["Output does not clearly reference the fixture or teams."],
    passed,
  };
}

function checkOriginality(text: string) {
  const sentences = text.split(/[.!?]\s+/).map((item) => item.trim()).filter(Boolean);
  const unique = new Set(sentences.map((item) => item.toLowerCase()));
  const passed = sentences.length < 3 || unique.size / sentences.length > 0.7;
  return {
    issues: passed ? [] : ["Output repeats the same structure too often."],
    passed,
  };
}

function runPlatformFormatCheck(asset: SocialAsset) {
  const expected =
    asset.contentType === "carousel" ? Boolean(asset.slides?.length) :
    asset.contentType === "video_script" ? Boolean(asset.script) :
    asset.body.trim().length > 24;
  return { expected, status: expected ? "pass" : "warning" as const };
}

function checkLiveDataGrounding(sourceMap: SourceMap, liveDataBundle?: LiveDataBundle): QualityGateResult {
  const freshness = liveDataBundle ? sourceValidationService.summarizeFreshness(liveDataBundle.sources) : sourceMap.sourceFreshnessStatus;
  const issues = [
    !sourceMap.liveResearchUsed ? "Live research was not used." : "",
    !sourceMap.aiIntelligenceBriefUsed ? "AI intelligence brief was not used." : "",
    !sourceMap.liveDataBundleId ? "LiveDataBundle ID is missing." : "",
    freshness === "stale" ? "Critical source freshness is stale." : "",
    freshness === "unknown" ? "Source freshness is unknown." : "",
    ...(liveDataBundle?.sourceChecksNeeded.map((item) => `Source check needed: ${item}`) ?? []),
    ...(liveDataBundle?.conflicts.map((conflict) => `Source conflict: ${conflict.field}`) ?? sourceMap.sourceConflicts?.map((conflict) => `Source conflict: ${conflict.field}`) ?? []),
  ].filter(Boolean);
  const score = Math.max(0, 100 - issues.length * 14 - (freshness === "stale" ? 30 : 0));

  return {
    issues,
    passed: issues.length === 0 || (freshness !== "stale" && !issues.some((issue) => /conflict|Live research was not used/i.test(issue))),
    score,
    shouldRegenerate: freshness === "stale" || issues.some((issue) => /Live research was not used|LiveDataBundle ID|Source conflict/i.test(issue)),
    suggestedFixes: issues.map((issue) => `Resolve live grounding issue: ${issue}`),
  };
}

function checkSourceGrounding(sourceMap: SourceMap): QualityGateResult {
  const issues = [
    !sourceMap.matchRecordUsed ? "MatchRecord was not used." : "",
    !sourceMap.matchEnrichmentUsed ? "MatchEnrichment was not used." : "",
    ...sourceMap.missingSources.map((source) => `Missing source: ${source}`),
    sourceMap.retrievedContextFiles.length === 0 ? "No context documents were retrieved." : "",
  ].filter(Boolean);
  const score = Math.max(0, 100 - issues.length * 18 - (sourceMap.confidence === "low" ? 30 : 0));
  return {
    issues,
    passed: score >= 70 && sourceMap.confidence !== "low",
    score,
    shouldRegenerate: score < 70,
    suggestedFixes: issues.map((issue) => `Resolve grounding issue: ${issue}`),
  };
}

function gradeOutputWithRubric(text: string, sourceMap: SourceMap, matchRecord?: MatchRecord): QualityGateResult {
  const grounding = checkSourceGrounding(sourceMap);
  const scan = scanContent(text);
  const relevance = matchRecord ? checkOutputRelevance(text, matchRecord) : { issues: [], passed: true };
  const originality = checkOriginality(text);
  const negative = checkAgainstNegativeExamples(text);
  const variation = matchRecord ? variationGuardService.runVariationGuard({
    body: text,
    headline: text.split(/\n/).find(Boolean) ?? "",
    matchRecord,
    primaryAngle: matchRecord.selectedContentAngle?.primaryAngle.title,
  }) : undefined;
  const sourceGrounding = matchRecord ? sourceGroundingService.checkSourceGrounding(text, matchRecord, sourceMap) : undefined;
  const factualGaps = matchRecord ? factualGapService.detectFactualGaps(matchRecord) : [];
  const contextLeakage = contextLeakageChecker.checkContextLeakage(text);
  const issues = [
    ...grounding.issues,
    ...scan.blockedPhrases.map((phrase) => `Blocked phrase: ${phrase}`),
    ...scan.pressureCtas.map((phrase) => `Pressure CTA: ${phrase}`),
    ...scan.missingResponsibleSignals.map((signal) => `Missing responsible signal: ${signal}`),
    ...relevance.issues,
    ...originality.issues,
    ...negative.issues,
    ...(variation?.recommendedVariationFixes ?? []),
    ...(sourceGrounding?.issues ?? []),
    ...contextLeakage.leakedPhrases.map((phrase) => `Context leakage: ${phrase}`),
  ];
  const score = Math.max(0, grounding.score - issues.length * 6);
  const status = scan.status === "fail" || variation?.status === "block" || contextLeakage.status === "block" ? "block" : issues.length > 0 || variation?.status === "revise" || factualGaps.length > 0 ? "revise" : "pass";
  return {
    canPublish: status === "pass",
    canSave: status !== "block",
    canSendToQA: status !== "block",
    checks: {
      bannedPhrases: scan.blockedPhrases,
      factualGaps,
      genericOutput: originality,
      contextLeakage,
      localRelevance: matchRecord?.matchIntelligenceSnapshot?.localAudienceContext,
      onlineResearchGrounding: matchRecord?.onlineResearchSnapshot ? "present" : "missing",
      pressureCtas: scan.pressureCtas,
      responsibleLanguage: scan.checks.find((check) => check.id === "responsible-signals"),
      sourceGrounding,
      variationGuard: variation,
    },
    issues,
    passed: score >= 72 && status !== "block" && relevance.passed && negative.passed,
    score,
    severity: status === "block" ? 1 : status === "revise" ? 2 : 0,
    shouldRegenerate: score < 72 || status === "block",
    status,
    suggestedFixes: issues.map((issue) => `Fix: ${issue}`),
  };
}

function checkNoDummyText(text: string, matchRecord?: MatchRecord) {
  const activeFixture = matchRecord?.aiEnrichment.fixture.toLowerCase();
  const genericPatterns = [
    /\[fixture\]: use as an educational angle/i,
    /this should be explained as educational football intelligence(?:,? not a pick guarantee)?\.?/i,
    /Manchester City vs Arsenal/i,
    /Shepherd interpretation is pending/i,
    /Pending signal/i,
    /fake zero-filled/i,
    /Tone:\s*clear,\s*football-native,\s*responsible/i,
    /CTA:\s*Read the full match context/i,
  ];
  const issues = genericPatterns
    .filter((pattern) => pattern.test(text) && (!/Manchester City vs Arsenal/i.test(pattern.source) || activeFixture !== "manchester city vs arsenal"))
    .map((pattern) => `Dummy or irrelevant text matched: ${pattern.source}`);
  const repeatedLines = text
    .split(/\n+/)
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line.length > 48);
  const duplicates = repeatedLines.filter((line, index) => repeatedLines.indexOf(line) !== index);
  return {
    issues: [...issues, ...(duplicates.length ? ["Repeated generic lines detected."] : [])],
    passed: issues.length === 0 && duplicates.length === 0,
  };
}

export const qualityGateService = {
  checkAgainstNegativeExamples(text: string) {
    return checkAgainstNegativeExamples(text);
  },
  checkOutputRelevance(text: string, matchRecord: MatchRecord) {
    return checkOutputRelevance(text, matchRecord);
  },
  checkOriginality(text: string) {
    return checkOriginality(text);
  },
  checkNoDummyText,
  checkPlatformFit(asset: SocialAsset) {
    return runPlatformFormatCheck(asset);
  },
  checkResponsibleLanguage(text: string) {
    return scanContent(text);
  },
  checkSeoCompleteness(briefOrArticle: { h1?: string; metaDescription?: string; primaryKeyword?: string; seoTitle?: string; internalLinkTargets?: unknown[] }) {
    const issues = [
      !briefOrArticle.seoTitle ? "SEO title is missing." : "",
      !briefOrArticle.metaDescription ? "Meta description is missing." : "",
      !briefOrArticle.h1 ? "H1 is missing." : "",
      !briefOrArticle.primaryKeyword ? "Primary keyword is missing." : "",
      !(briefOrArticle.internalLinkTargets?.length) ? "Internal link targets are missing." : "",
    ].filter(Boolean);
    return { issues, passed: issues.length === 0 };
  },
  checkSourceGrounding(sourceMap: SourceMap): QualityGateResult {
    return checkSourceGrounding(sourceMap);
  },
  checkLiveDataGrounding(sourceMap: SourceMap, liveDataBundle?: LiveDataBundle) {
    return checkLiveDataGrounding(sourceMap, liveDataBundle);
  },
  gradeOutputWithRubric(text: string, sourceMap: SourceMap, matchRecord?: MatchRecord): QualityGateResult {
    const result = gradeOutputWithRubric(text, sourceMap, matchRecord);
    const dummy = checkNoDummyText(text, matchRecord);
    const issues = [...result.issues, ...dummy.issues];
    return {
      ...result,
      issues,
      passed: result.passed && dummy.passed,
      shouldRegenerate: result.shouldRegenerate || !dummy.passed,
      suggestedFixes: [...result.suggestedFixes, ...dummy.issues.map((issue) => `Fix: ${issue}`)],
    };
  },
  runLiveQualityGate({
    aiIntelligenceBrief,
    liveDataBundle,
    matchRecord,
    sourceMap,
    text,
  }: {
    aiIntelligenceBrief?: AIIntelligenceBrief;
    liveDataBundle?: LiveDataBundle;
    matchRecord?: MatchRecord;
    sourceMap: SourceMap;
    text: string;
  }): QualityGateResult {
    const rubric = gradeOutputWithRubric(text, sourceMap, matchRecord);
    const liveGrounding = checkLiveDataGrounding(sourceMap, liveDataBundle);
    const intelligenceIssues = [
      aiIntelligenceBrief?.whatToAvoid.some((avoid) => text.toLowerCase().includes(avoid.toLowerCase())) ? "Output may include an explicitly avoided claim." : "",
      ...(aiIntelligenceBrief?.sourceChecksStillNeeded.map((item) => `Source check still needed: ${item}`) ?? []),
    ].filter(Boolean);
    const issues = [...rubric.issues, ...liveGrounding.issues, ...intelligenceIssues];
    const status = issues.some((issue) => /stale|conflict|blocked phrase|pressure cta|context leakage|Live research was not used/i.test(issue))
      ? "block"
      : issues.length
        ? "revise"
        : "pass";
    const score = Math.max(0, Math.min(rubric.score, liveGrounding.score) - intelligenceIssues.length * 8);
    const evidenceStatus = liveDataBundle?.evidenceSnapshot?.status;
    const publishableEvidence = evidenceStatus === "source_grounded" || evidenceStatus === "verified";

    return {
      canPublish: status === "pass" && publishableEvidence && Boolean(sourceMap.liveResearchUsed && sourceMap.aiIntelligenceBriefUsed),
      canSave: status !== "block",
      canSendToQA: status !== "block",
      checks: {
        ...rubric.checks,
        aiIntelligenceBrief,
        liveDataGrounding: liveGrounding,
        evidenceSnapshot: liveDataBundle?.evidenceSnapshot,
        sourceFreshness: liveDataBundle ? sourceValidationService.summarizeFreshness(liveDataBundle.sources) : sourceMap.sourceFreshnessStatus,
      },
      issues,
      passed: status === "pass",
      score,
      severity: status === "block" ? 1 : status === "revise" ? 2 : 0,
      shouldRegenerate: status === "block" || rubric.shouldRegenerate || liveGrounding.shouldRegenerate,
      status,
      suggestedFixes: issues.map((issue) => `Fix: ${issue}`),
    };
  },
  checkBriefCompleteness(brief: { primaryKeyword?: string; sectionInstructions?: unknown[]; shepherdSummary?: string; internalLinkTargets?: unknown[] }) {
    const issues = [
      !brief.primaryKeyword ? "Primary keyword is missing." : "",
      !(brief.sectionInstructions?.length) ? "Section instructions are missing." : "",
      !brief.shepherdSummary ? "Shepherd summary is missing." : "",
      !(brief.internalLinkTargets?.length) ? "Internal links are missing." : "",
    ].filter(Boolean);
    return { issues, passed: issues.length === 0 };
  },
  checkDraftGrounding(text: string, sourceMap: SourceMap, matchRecord?: MatchRecord) {
    return this.gradeOutputWithRubric(text, sourceMap, matchRecord);
  },
  checkKeywordUse(text: string, keywords: string[]) {
    const lower = text.toLowerCase();
    const missing = keywords.filter((keyword) => !lower.includes(keyword.toLowerCase()));
    return { issues: missing.map((keyword) => `Keyword missing: ${keyword}`), passed: missing.length === 0 };
  },
  runArticleQualityChecks(
    articleDraft: ArticleDraft,
    matchRecord: MatchRecord,
    shepherdInterpretation?: ShepherdInterpretationRecord,
    sourceObject?: ArticleSourceObject,
  ) {
    return {
      article: runArticleQualityPipeline(articleDraft, matchRecord, shepherdInterpretation),
      source: sourceObject ? scanContent(sourceObject.bodyText) : undefined,
    };
  },
  runBetKultureToneCheck(text: string) {
    return scanContent(text);
  },
  runPlatformFormatCheck(asset: SocialAsset) {
    return runPlatformFormatCheck(asset);
  },
  runResponsibleLanguageCheck,
  runSeoChecks: runSeoArticleChecks,
  runSocialAssetQualityChecks: runSocialAssetQualityPipeline,
};
