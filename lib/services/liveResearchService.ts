import "server-only";

import type {
  LiveDataBundle,
  LiveSource,
  MatchRecord,
  ResearchPurpose,
} from "@/lib/masterWorkflow";
import type { DiscoveredSource } from "@/lib/services/sourceDiscoveryService";
import { fixtureVerificationService } from "@/lib/services/fixtureVerificationService";
import { matchDataProviderService } from "@/lib/services/matchDataProviderService";
import { researchCacheService } from "@/lib/services/researchCacheService";
import { sourceDiscoveryService } from "@/lib/services/sourceDiscoveryService";
import { sourceValidationService } from "@/lib/services/sourceValidationService";

function now() {
  return new Date().toISOString();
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

function textIncludesAny(text: string, words: string[]) {
  const lower = text.toLowerCase();
  return words.some((word) => lower.includes(word));
}

function extractNotes(sources: Array<DiscoveredSource | LiveSource>, words: string[]) {
  return sources.flatMap((source) => {
    const text = "notes" in source ? source.notes : source.text ?? "";
    if (!textIncludesAny(text, words)) return [];
    return [text.slice(0, 220)];
  });
}

function getNestedString(value: unknown, path: string[]) {
  let current = value;
  for (const key of path) {
    if (!current || typeof current !== "object" || !(key in current)) return "";
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "string" || typeof current === "number" ? String(current) : "";
}

function normalizeLiveData(matchRecord: MatchRecord, discovered: DiscoveredSource[], providerData: Record<string, unknown>) {
  const providerMatch = providerData.footballDataMatch;
  const homeTeam = getNestedString(providerMatch, ["homeTeam", "name"]);
  const awayTeam = getNestedString(providerMatch, ["awayTeam", "name"]);
  const utcDate = getNestedString(providerMatch, ["utcDate"]);
  const venue = getNestedString(providerMatch, ["venue"]) || matchRecord.userInput.venue;
  const status = getNestedString(providerMatch, ["status"]);
  const fullTimeHome = getNestedString(providerMatch, ["score", "fullTime", "home"]);
  const fullTimeAway = getNestedString(providerMatch, ["score", "fullTime", "away"]);
  const finalScore = fullTimeHome && fullTimeAway ? `${fullTimeHome}-${fullTimeAway}` : "";
  const sourceText = discovered.map((source) => source.text ?? "").join("\n");

  return {
    currentForm: extractNotes(discovered, ["form", "recent"]),
    extraTime: /extra time/i.test(sourceText),
    finalScore,
    goalscorers: extractNotes(discovered, ["goal", "scored", "goalscorer"]),
    injuries: extractNotes(discovered, ["injur", "fitness", "doubt"]),
    kickoffTime: utcDate ? new Date(utcDate).toISOString() : matchRecord.userInput.kickoffTime,
    matchEvents: extractNotes(discovered, ["red card", "penalty", "extra time", "goal"]),
    matchStatus: status || "unverified",
    officialSquads: extractNotes(discovered, ["squad", "lineup", "line-up"]),
    penalties: /penalt/i.test(sourceText),
    suspensions: extractNotes(discovered, ["suspension", "suspended", "ban"]),
    teamNews: extractNotes(discovered, ["team news", "lineup", "line-up", "squad"]),
    venue,
    providerFixture: homeTeam && awayTeam ? `${homeTeam} vs ${awayTeam}` : "",
  };
}

function missingFactsForPurpose(researchPurpose: ResearchPurpose, bundle: Pick<LiveDataBundle, "liveData" | "sources">) {
  const missing = [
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
  const sourceScore = sources.reduce((score, source) => {
    const credibility = source.credibilityStatus === "high" ? 14 : source.credibilityStatus === "medium" ? 8 : 2;
    const freshness = source.freshnessStatus === "fresh" ? 10 : source.freshnessStatus === "acceptable" ? 5 : 0;
    return score + credibility + freshness;
  }, 0);
  return Math.max(0, Math.min(100, 35 + sourceScore - missingFacts.length * 8 - conflicts.length * 10));
}

function createResearchSummary(liveDataBundle: LiveDataBundle) {
  return [
    `${liveDataBundle.fixture}: ${liveDataBundle.competition}, ${liveDataBundle.round}.`,
    `Sources checked: ${liveDataBundle.sources.length}.`,
    `Freshness: ${sourceValidationService.summarizeFreshness(liveDataBundle.sources)}.`,
    liveDataBundle.missingFacts.length ? `Missing facts: ${liveDataBundle.missingFacts.join(", ")}.` : "No major missing facts detected.",
    liveDataBundle.conflicts.length ? `Conflicts: ${liveDataBundle.conflicts.map((conflict) => conflict.field).join(", ")}.` : "No source conflicts detected.",
  ].join(" ");
}

export async function runLiveResearch(matchRecord: MatchRecord, researchPurpose: ResearchPurpose, options: { forceRefresh?: boolean } = {}) {
  const cached = options.forceRefresh ? undefined : researchCacheService.getCachedResearch(matchRecord.matchId, researchPurpose);
  if (cached) return cached.result;

  const discovered = sourceDiscoveryService.discoverSources(matchRecord, researchPurpose);
  const provider = await matchDataProviderService.fetchConfiguredProviderData(matchRecord, researchPurpose);
  const internalSources = discovered.map((source) => liveSourceFromDiscovered(source, researchPurpose));
  const providerSources = provider.sources.map((source) => ({
    ...source,
    credibilityStatus: sourceValidationService.validateSourceCredibility(source),
    freshnessStatus: sourceValidationService.validateSourceFreshness(source, researchPurpose),
  }));
  const sources = [...internalSources, ...providerSources];
  const normalized = normalizeLiveData(matchRecord, discovered, provider.data);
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
    sourceChecksNeeded: [],
    sources,
  };
  const conflicts = fixtureVerificationService.detectFactualConflicts(matchRecord, bundleDraft);
  const missingFacts = missingFactsForPurpose(researchPurpose, bundleDraft);
  const sourceChecksNeeded = Array.from(new Set([
    ...missingFacts,
    ...conflicts.map((conflict) => `Resolve ${conflict.field} conflict before publishing`),
    ...provider.providerStatuses
      .filter((status) => status.status !== "available")
      .map((status) => `${status.provider}: ${status.note}`),
  ]));
  const bundle: LiveDataBundle = {
    ...bundleDraft,
    confidence: confidenceForBundle(sources, missingFacts, conflicts),
    conflicts,
    missingFacts,
    sourceChecksNeeded,
  };

  researchCacheService.cacheResearchResult(matchRecord.matchId, researchPurpose, bundle);
  return bundle;
}

export function attachResearchToPrompt(prompt: string, liveDataBundle: LiveDataBundle, aiIntelligenceBrief?: { recommendedOutputDirection?: string }) {
  return [
    prompt,
    "",
    "LIVE DATA BUNDLE",
    JSON.stringify(liveDataBundle, null, 2),
    aiIntelligenceBrief ? `AI INTELLIGENCE DIRECTION\n${aiIntelligenceBrief.recommendedOutputDirection ?? ""}` : "",
  ].filter(Boolean).join("\n\n");
}

export function fetchLiveSource(sourceConfig: DiscoveredSource, researchPurpose: ResearchPurpose) {
  return liveSourceFromDiscovered(sourceConfig, researchPurpose);
}

export function getCachedResearch(matchId: string, researchPurpose: ResearchPurpose) {
  return researchCacheService.getCachedResearch(matchId, researchPurpose)?.result;
}

export async function refreshResearch(matchRecord: MatchRecord, researchPurpose: ResearchPurpose) {
  researchCacheService.clearCachedResearch(matchRecord.matchId, researchPurpose);
  return runLiveResearch(matchRecord, researchPurpose, { forceRefresh: true });
}

export const liveResearchService = {
  attachResearchToPrompt,
  cacheResearchResult: researchCacheService.cacheResearchResult,
  compareLiveDataWithMatchRecord: fixtureVerificationService.compareLiveDataWithMatchRecord,
  createResearchSummary,
  detectFactualConflicts: fixtureVerificationService.detectFactualConflicts,
  discoverSources: sourceDiscoveryService.discoverSources,
  fetchLiveSource,
  getCachedResearch,
  normalizeLiveData,
  refreshResearch,
  runLiveResearch,
  validateSourceCredibility: sourceValidationService.validateSourceCredibility,
  validateSourceFreshness: sourceValidationService.validateSourceFreshness,
};
