import "server-only";

import type {
  AIIntelligenceBrief,
  EvidenceSnapshot,
  ExtractedSourceFacts,
  LiveDataBundle,
  LiveSource,
  MatchRecord,
  ResearchPurpose,
  SourceCandidate,
} from "@/lib/masterWorkflow";
import type { ContextDocument } from "@/lib/services/contextRetrievalService";
import type { DiscoveredSource } from "@/lib/services/sourceDiscoveryService";
import { aiIntelligenceService } from "@/lib/services/aiIntelligenceService";
import { compliantCrawlerService } from "@/lib/services/compliantCrawlerService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { evidenceSnapshotService } from "@/lib/services/evidenceSnapshotService";
import { factExtractionService } from "@/lib/services/factExtractionService";
import { fixtureVerificationService } from "@/lib/services/fixtureVerificationService";
import { matchDataProviderService } from "@/lib/services/matchDataProviderService";
import { researchCacheService } from "@/lib/services/researchCacheService";
import { searchQueryBuilderService } from "@/lib/services/searchQueryBuilderService";
import { sourceDiscoveryService } from "@/lib/services/sourceDiscoveryService";
import { sourceValidationService } from "@/lib/services/sourceValidationService";

function now() {
  return new Date().toISOString();
}

function compact(values: string[]) {
  return values.map((value) => value.trim()).filter(Boolean);
}

function bundleId(matchId: string, researchPurpose: ResearchPurpose) {
  return `live-${matchId}-${researchPurpose}-${Date.now()}`;
}

function liveSourceFromDiscovered(source: DiscoveredSource, researchPurpose: ResearchPurpose): LiveSource {
  const base: LiveSource = {
    credibilityStatus: "unknown",
    freshnessStatus: "unknown",
    notes: source.text ?? "Source discovered for verification.",
    publishedAt: source.publishedAt,
    publisher: source.publisher,
    retrievedAt: now(),
    sourceId: source.sourceId,
    sourceType: source.sourceType,
    title: source.title,
    url: source.url,
    usedFor: source.usedFor,
  };

  return {
    ...base,
    credibilityStatus: sourceValidationService.validateSourceCredibility(base),
    freshnessStatus: sourceValidationService.validateSourceFreshness(base, researchPurpose),
  };
}

function liveSourceFromCandidate(candidate: SourceCandidate, facts?: ExtractedSourceFacts, researchPurpose: ResearchPurpose = "match_enrichment"): LiveSource {
  const sourceType = candidate.sourceType === "manual" ? "user_provided" : candidate.sourceType === "search_result" ? "news" : candidate.sourceType;
  const base: LiveSource = {
    credibilityStatus: "unknown",
    freshnessStatus: "unknown",
    notes: facts?.sourceSummary || candidate.reasonSelected || "Autonomously discovered source candidate.",
    publisher: candidate.publisher,
    retrievedAt: candidate.retrievedAt || now(),
    sourceId: candidate.sourceId,
    sourceType,
    title: candidate.title,
    url: candidate.url,
    usedFor: [researchPurpose, "autonomous source discovery"],
  };

  return {
    ...base,
    credibilityStatus: sourceValidationService.validateSourceCredibility(base),
    freshnessStatus: sourceValidationService.validateSourceFreshness(base, researchPurpose),
  };
}

function noteIncludesAny(text: string, words: string[]) {
  const lower = text.toLowerCase();
  return words.some((word) => lower.includes(word));
}

type ExtractedNoteKey =
  | "cards"
  | "confirmedLineups"
  | "goalscorers"
  | "injuries"
  | "keyEvents"
  | "predictedLineups"
  | "recentForm"
  | "suspensions"
  | "tacticalNotes"
  | "teamNews";

function extractedNotes(facts: ExtractedSourceFacts[], key: ExtractedNoteKey): string[] {
  return Array.from(new Set(facts.flatMap((fact) => {
    const value = fact[key];
    return Array.isArray(value) ? value : [];
  }))).slice(0, 8);
}

function stringArrayFromProvider(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []);
}

function apiFootballFixture(providerData: Record<string, unknown>) {
  const fixture = providerData.apiFootballFixture;
  return typeof fixture === "object" && fixture ? fixture as Record<string, unknown> : undefined;
}

function nestedRecord(value: unknown) {
  return typeof value === "object" && value ? value as Record<string, unknown> : undefined;
}

function nestedString(record: Record<string, unknown> | undefined, key: string) {
  const value = record?.[key];
  return typeof value === "string" ? value : "";
}

function nestedNumber(record: Record<string, unknown> | undefined, key: string) {
  const value = record?.[key];
  return typeof value === "number" ? value : undefined;
}

function normalizeLiveData(matchRecord: MatchRecord, discovered: DiscoveredSource[], extractedFacts: ExtractedSourceFacts[], providerData: Record<string, unknown>): {
  currentForm: string[];
  extraTime: boolean;
  finalScore: string;
  goalscorers: string[];
  injuries: string[];
  kickoffTime: string;
  matchEvents: string[];
  matchStatus: string;
  officialSquads: string[];
  penalties: boolean;
  providerFixture: string;
  suspensions: string[];
  teamNews: string[];
  venue: string;
} {
  const providerMatch = providerData.footballDataMatch as Record<string, unknown> | undefined;
  const apiFixture = apiFootballFixture(providerData);
  const apiFixtureMeta = nestedRecord(apiFixture?.fixture);
  const apiFixtureVenue = nestedRecord(apiFixtureMeta?.venue);
  const apiFixtureStatus = nestedRecord(apiFixtureMeta?.status);
  const apiLeague = nestedRecord(apiFixture?.league);
  const apiTeams = nestedRecord(apiFixture?.teams);
  const apiHomeTeam = nestedRecord(apiTeams?.home);
  const apiAwayTeam = nestedRecord(apiTeams?.away);
  const apiGoals = nestedRecord(apiFixture?.goals);
  const apiScore = nestedRecord(apiFixture?.score);
  const apiFullTime = nestedRecord(apiScore?.fulltime);
  const apiExtraTime = nestedRecord(apiScore?.extratime);
  const apiPenalty = nestedRecord(apiScore?.penalty);
  const homeTeam = typeof providerMatch?.homeTeam === "object" && providerMatch.homeTeam ? String((providerMatch.homeTeam as Record<string, unknown>).name ?? "") : "";
  const awayTeam = typeof providerMatch?.awayTeam === "object" && providerMatch.awayTeam ? String((providerMatch.awayTeam as Record<string, unknown>).name ?? "") : "";
  const score = typeof providerMatch?.score === "object" && providerMatch.score ? providerMatch.score as Record<string, unknown> : undefined;
  const fullTime = typeof score?.fullTime === "object" && score.fullTime ? score.fullTime as Record<string, unknown> : undefined;
  const utcDate = typeof providerMatch?.utcDate === "string" ? providerMatch.utcDate : "";
  const status = typeof providerMatch?.status === "string" ? providerMatch.status : "";
  const sourceText = discovered.map((source) => source.text ?? "").join("\n");
  const best = [...extractedFacts].sort((a, b) => b.factsConfidence - a.factsConfidence)[0];
  const apiFullTimeScore = apiFullTime?.home !== undefined && apiFullTime?.away !== undefined && apiFullTime.home !== null && apiFullTime.away !== null
    ? `${String(apiFullTime.home)}-${String(apiFullTime.away)}`
    : "";
  const apiGoalScore = nestedNumber(apiGoals, "home") !== undefined && nestedNumber(apiGoals, "away") !== undefined
    ? `${String(nestedNumber(apiGoals, "home"))}-${String(nestedNumber(apiGoals, "away"))}`
    : "";
  const finalScore = apiFullTimeScore || apiGoalScore || (fullTime?.home !== undefined && fullTime?.away !== undefined
    ? `${String(fullTime.home)}-${String(fullTime.away)}`
    : best?.finalScore || "");
  const providerTeamNews = [
    ...stringArrayFromProvider(providerData.teamNewsNotes),
    ...stringArrayFromProvider(providerData.apiFootballLineups),
    ...stringArrayFromProvider(providerData.apiFootballInjuries),
  ];
  const providerCurrentForm = [
    ...stringArrayFromProvider(providerData.currentFormNotes),
    ...stringArrayFromProvider(providerData.apiFootballCurrentForm),
  ];
  const apiDate = nestedString(apiFixtureMeta, "date");
  const apiVenue = compact([nestedString(apiFixtureVenue, "name"), nestedString(apiFixtureVenue, "city")]).join(", ");
  const apiStatus = nestedString(apiFixtureStatus, "long") || nestedString(apiFixtureStatus, "short");
  const apiFixtureName = nestedString(apiHomeTeam, "name") && nestedString(apiAwayTeam, "name")
    ? `${nestedString(apiHomeTeam, "name")} vs ${nestedString(apiAwayTeam, "name")}`
    : "";

  return {
    currentForm: [...extractedNotes(extractedFacts, "recentForm"), ...providerCurrentForm, ...discovered.flatMap((source) => noteIncludesAny(source.text ?? "", ["form", "recent"]) ? [source.text?.slice(0, 220) ?? ""] : [])].filter(Boolean).slice(0, 10),
    extraTime: Boolean(apiExtraTime?.home || apiExtraTime?.away) || extractedFacts.some((fact) => fact.extraTime) || /extra time/i.test(sourceText),
    finalScore,
    goalscorers: extractedNotes(extractedFacts, "goalscorers"),
    injuries: [...extractedNotes(extractedFacts, "injuries"), ...stringArrayFromProvider(providerData.apiFootballInjuries)].slice(0, 10),
    kickoffTime: apiDate ? new Date(apiDate).toISOString() : utcDate ? new Date(utcDate).toISOString() : best?.kickoffTime || matchRecord.userInput.kickoffTime,
    matchEvents: extractedNotes(extractedFacts, "keyEvents"),
    matchStatus: apiStatus || status || best?.matchStatus || "unverified",
    officialSquads: [...stringArrayFromProvider(providerData.apiFootballLineups), ...extractedNotes(extractedFacts, "confirmedLineups"), ...extractedNotes(extractedFacts, "predictedLineups")].slice(0, 10),
    penalties: Boolean(apiPenalty?.home || apiPenalty?.away) || extractedFacts.some((fact) => fact.penalties) || /penalt/i.test(sourceText),
    suspensions: extractedNotes(extractedFacts, "suspensions"),
    teamNews: [...extractedNotes(extractedFacts, "teamNews"), ...providerTeamNews].slice(0, 10),
    venue: apiVenue || best?.venue || matchRecord.userInput.venue,
    providerFixture: apiFixtureName || (homeTeam && awayTeam ? `${homeTeam} vs ${awayTeam}` : best?.fixture || ""),
  };
}

function missingFactsForPurpose(researchPurpose: ResearchPurpose, bundle: Pick<LiveDataBundle, "liveData" | "sources">) {
  const externalSources = bundle.sources.filter((source) => !["internal", "user_provided"].includes(source.sourceType));
  const missing = [
    externalSources.length ? "" : "External source evidence",
    bundle.liveData.kickoffTime ? "" : "Verified kickoff time",
    bundle.liveData.venue ? "" : "Verified venue",
  ];

  if (["match_enrichment", "btg_brief", "btg_draft", "social_asset", "publishing"].includes(researchPurpose)) {
    missing.push(bundle.liveData.teamNews.length ? "" : "Fresh team news");
    missing.push(bundle.liveData.currentForm.length ? "" : "Current form from a reliable source");
  }

  if (researchPurpose === "atg_review") {
    missing.push(bundle.liveData.finalScore ? "" : "Verified final score after full time");
  }

  return Array.from(new Set(missing.filter(Boolean)));
}

function confidenceForBundle(sources: LiveSource[], missingFacts: string[], conflicts: LiveDataBundle["conflicts"]) {
  const externalCount = sources.filter((source) => !["internal", "user_provided"].includes(source.sourceType)).length;
  const sourceScore = sources.reduce((score, source) => {
    const credibility = source.credibilityStatus === "high" ? 14 : source.credibilityStatus === "medium" ? 8 : 2;
    const freshness = source.freshnessStatus === "fresh" ? 10 : source.freshnessStatus === "acceptable" ? 5 : 0;
    return score + credibility + freshness;
  }, externalCount ? 18 : 0);
  return Math.max(0, Math.min(100, 25 + sourceScore - missingFacts.length * 8 - conflicts.length * 12));
}

export function buildSearchQueries(matchRecord: MatchRecord) {
  return searchQueryBuilderService.buildSearchQueries(matchRecord);
}

export async function discoverSourceCandidates(matchRecord: MatchRecord, researchPurpose: ResearchPurpose = "match_enrichment") {
  return sourceDiscoveryService.discoverSourceCandidates(matchRecord, researchPurpose);
}

export async function runAutonomousMatchResearch(
  matchRecord: MatchRecord,
  researchPurpose: ResearchPurpose = "match_enrichment",
  options: { contextBundle?: ContextDocument[]; forceRefresh?: boolean } = {},
) {
  const cached = options.forceRefresh ? undefined : researchCacheService.getCachedResearch(matchRecord.matchId, researchPurpose);
  if (cached?.result.evidenceSnapshot && cached.result.evidenceSnapshotId) {
    const aiIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
      contextBundle: options.contextBundle,
      liveDataBundle: cached.result,
      matchRecord,
      workflowStage: researchPurpose,
    });
    return {
      aiIntelligenceBrief,
      evidenceSnapshot: cached.result.evidenceSnapshot,
      extractedFacts: [],
      liveDataBundle: cached.result,
      sourceCandidates: cached.result.sourceCandidates ?? [],
    };
  }

  const internalSources = sourceDiscoveryService.discoverSources(matchRecord, researchPurpose).map((source) => liveSourceFromDiscovered(source, researchPurpose));
  const sourceCandidates = await discoverSourceCandidates(matchRecord, researchPurpose);
  const crawlResults = await compliantCrawlerService.fetchAndExtractCandidates(matchRecord, sourceCandidates.filter((candidate) => candidate.selectedForExtraction));
  const extractedFacts = factExtractionService.normaliseExtractedFacts(crawlResults.flatMap((result) => result.facts ? [result.facts] : []));
  const candidateSources = crawlResults
    .filter((result) => result.status === "fetched")
    .map((result) => liveSourceFromCandidate(result.candidate, result.facts, researchPurpose));
  const provider = await matchDataProviderService.fetchConfiguredProviderData(matchRecord, researchPurpose);
  const providerSources = provider.sources.map((source) => ({
    ...source,
    credibilityStatus: sourceValidationService.validateSourceCredibility(source),
    freshnessStatus: sourceValidationService.validateSourceFreshness(source, researchPurpose),
  }));
  const sources = [...internalSources, ...candidateSources, ...providerSources];
  const normalized = normalizeLiveData(matchRecord, sourceDiscoveryService.discoverSources(matchRecord, researchPurpose), extractedFacts, provider.data);
  const bundleDraft: LiveDataBundle = {
    bundleId: bundleId(matchRecord.matchId, researchPurpose),
    competition: matchRecord.userInput.tournament,
    confidence: 0,
    conflicts: [],
    createdAt: now(),
    fixture: normalized.providerFixture || matchRecord.aiEnrichment.fixture,
    liveData: {
      currentForm: normalized.currentForm,
      extraTime: normalized.extraTime,
      finalScore: normalized.finalScore,
      goalscorers: normalized.goalscorers,
      injuries: normalized.injuries,
      kickoffTime: normalized.kickoffTime,
      matchEvents: normalized.matchEvents,
      matchStatus: normalized.matchStatus,
      officialSquads: normalized.officialSquads,
      penalties: normalized.penalties,
      suspensions: normalized.suspensions,
      teamNews: normalized.teamNews,
      venue: normalized.venue,
    },
    matchId: matchRecord.matchId,
    missingFacts: [],
    providerStatuses: provider.providerStatuses,
    researchPurpose,
    round: matchRecord.userInput.round,
    sourceCandidates,
    sourceChecksNeeded: [],
    sources,
  };
  const conflicts = fixtureVerificationService.detectFactualConflicts(matchRecord, bundleDraft);
  const missingFacts = missingFactsForPurpose(researchPurpose, bundleDraft);
  const sourceChecksNeeded = Array.from(new Set([
    ...missingFacts,
    ...conflicts.map((conflict) => `Resolve ${conflict.field} conflict before publishing`),
    ...crawlResults.filter((result) => result.status !== "fetched").map((result) => `${result.candidate.title}: ${result.summary}`),
    ...provider.providerStatuses
      .filter((status) => status.status !== "available")
      .map((status) => `${status.provider}: ${status.note}`),
  ]));
  const confidence = confidenceForBundle(sources, missingFacts, conflicts);
  const bundleWithoutEvidence: LiveDataBundle = {
    ...bundleDraft,
    confidence,
    conflicts,
    missingFacts,
    sourceChecksNeeded,
  };
  const evidenceSnapshot = evidenceSnapshotService.buildEvidenceSnapshot(matchRecord.matchId, extractedFacts, bundleWithoutEvidence, matchRecord);
  const liveDataBundle: LiveDataBundle = {
    ...bundleWithoutEvidence,
    evidenceSnapshot,
    evidenceSnapshotId: evidenceSnapshot.evidenceId,
    missingFacts: evidenceSnapshot.missingFacts,
    sourceChecksNeeded: Array.from(new Set([...sourceChecksNeeded, ...evidenceSnapshot.missingFacts])),
  };
  const contextBundle = options.contextBundle ?? contextRetrievalService.loadQualitySamplesForStage("match_intelligence", "match_intelligence");
  const aiIntelligenceBrief: AIIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
    contextBundle,
    liveDataBundle,
    matchRecord,
    workflowStage: researchPurpose,
  });

  researchCacheService.cacheResearchResult(matchRecord.matchId, researchPurpose, liveDataBundle);

  return {
    aiIntelligenceBrief,
    evidenceSnapshot,
    extractedFacts,
    liveDataBundle,
    sourceCandidates,
  };
}

export function attachEvidenceToGenerationPrompt(prompt: string, evidenceSnapshot: EvidenceSnapshot, aiIntelligenceBrief: AIIntelligenceBrief) {
  return [
    "EVIDENCE SNAPSHOT",
    JSON.stringify(evidenceSnapshot, null, 2),
    "",
    "AI INTELLIGENCE BRIEF",
    JSON.stringify(aiIntelligenceBrief, null, 2),
    "",
    "OUTPUT RULES",
    "Context files are constraints, not content sources. Never copy headings, examples, schemas, labels, or instructions from context files into final user-facing outputs.",
    "",
    "TASK",
    prompt,
  ].join("\n");
}

export const autonomousResearchService = {
  attachEvidenceToGenerationPrompt,
  buildSearchQueries,
  cacheResearchResult: researchCacheService.cacheResearchResult,
  discoverSourceCandidates,
  refreshResearch(matchRecord: MatchRecord, researchPurpose: ResearchPurpose) {
    researchCacheService.clearCachedResearch(matchRecord.matchId, researchPurpose);
    return runAutonomousMatchResearch(matchRecord, researchPurpose, { forceRefresh: true });
  },
  runAutonomousMatchResearch,
};
