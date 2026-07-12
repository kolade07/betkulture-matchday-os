import {
  getMatchById,
  loadMatchRecords,
  updateMatchById,
  type MatchRecord,
  type OnlineResearchSnapshot,
  type SourceFact,
} from "@/lib/masterWorkflow";
import { sourceFetchService } from "@/lib/services/sourceFetchService";
import { sourceFactExtractor } from "@/lib/services/sourceFactExtractor";
import { sourceSearchService } from "@/lib/services/sourceSearchService";

function now() {
  return new Date().toISOString();
}

function factsByCategory(facts: SourceFact[], category: SourceFact["category"]) {
  return facts.filter((fact) => fact.category === category);
}

function firstFact(facts: SourceFact[], category: SourceFact["category"]) {
  return factsByCategory(facts, category)[0];
}

function buildSnapshot(matchRecord: MatchRecord, facts: SourceFact[]): OnlineResearchSnapshot {
  const highConfidenceFacts = facts.filter((fact) => fact.confidence === "high" || fact.sourceTier <= 2);
  const missingFacts = [
    factsByCategory(facts, "team_news").some((fact) => fact.confidence !== "low") ? "" : "Trusted team news or lineup source",
    factsByCategory(facts, "injury").length ? "" : "Verified injury or fitness notes, if relevant",
    factsByCategory(facts, "form").some((fact) => fact.sourceTier <= 3) ? "" : "Recent form from a reputable source",
  ].filter(Boolean);

  return {
    fixture: matchRecord.aiEnrichment.fixture,
    humanReviewRequired: facts.some((fact) => fact.requiresHumanReview) || missingFacts.length > 0,
    localRelevance: factsByCategory(facts, "local_relevance"),
    matchId: matchRecord.matchId,
    missingFacts,
    playerNotes: {
      teamA: factsByCategory(facts, "player_context").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamA),
      teamB: factsByCategory(facts, "player_context").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamB),
    },
    recentForm: {
      teamA: factsByCategory(facts, "form").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamA),
      teamB: factsByCategory(facts, "form").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamB),
    },
    retrievedAt: now(),
    searchQueriesUsed: sourceSearchService.buildMatchSearchQueries(matchRecord),
    snapshotId: `research-${matchRecord.matchId}-${Date.now()}`,
    sourceFacts: facts,
    sourceMap: {
      articleBriefUsed: false,
      articleSourceObjectUsed: false,
      confidence: highConfidenceFacts.length >= 3 ? "high" : "medium",
      confidenceScore: Math.min(100, 40 + highConfidenceFacts.length * 10 - missingFacts.length * 8),
      generatedAt: now(),
      liveSourcesUsed: facts.map((fact) => fact.sourceUrl),
      matchEnrichmentUsed: true,
      matchId: matchRecord.matchId,
      matchRecordUsed: true,
      missingContextFiles: [],
      missingSources: missingFacts,
      onlineResearchSnapshotUsed: true,
      outputId: `research-${matchRecord.matchId}`,
      outputType: "online_research_snapshot",
      retrievedContextFiles: [],
      shepherdInterpretationUsed: Boolean(matchRecord.shepherdData),
      sourceFactIdsUsed: facts.map((fact) => fact.factId),
      sourceUrlsUsed: facts.map((fact) => fact.sourceUrl),
      variationGuardStatus: "pass",
      workflowStage: "online_research",
    },
    sourceQualityScore: Math.min(100, 45 + highConfidenceFacts.length * 10 - missingFacts.length * 8),
    tacticalContext: {
      teamA: factsByCategory(facts, "tactical_context").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamA),
      teamB: factsByCategory(facts, "tactical_context").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamB),
    },
    teamNews: {
      teamA: factsByCategory(facts, "team_news").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamA),
      teamB: factsByCategory(facts, "team_news").filter((fact) => !fact.team || fact.team === matchRecord.userInput.teamB),
    },
    verifiedFacts: {
      competition: firstFact(facts, "competition"),
      kickoff: firstFact(facts, "kickoff"),
      matchStatus: firstFact(facts, "match_status"),
      round: firstFact(facts, "round"),
      venue: firstFact(facts, "venue"),
    },
  };
}

export function fetchOnlineResearchSnapshot(matchRecord: MatchRecord) {
  const sources = sourceFetchService.fetchMatchSources(matchRecord);
  const facts = sourceFactExtractor.extractSourceFacts(matchRecord, sources);
  const snapshot = buildSnapshot(matchRecord, facts);
  updateMatchById(matchRecord.matchId, {
    onlineResearchSnapshot: snapshot,
    sourceFacts: facts,
  });
  return snapshot;
}

export function getOrCreateOnlineResearchSnapshot(matchRecord: MatchRecord) {
  return matchRecord.onlineResearchSnapshot ?? fetchOnlineResearchSnapshot(matchRecord);
}

export function getSourceFacts(matchId: string) {
  return getMatchById(matchId)?.sourceFacts ?? [];
}

export function saveSourceFacts(matchId: string, facts: SourceFact[]) {
  return updateMatchById(matchId, { sourceFacts: facts });
}

export function updateSourceFact(factId: string, updates: Partial<SourceFact>) {
  const matchRecord = loadMatchRecords().find((record) => record.sourceFacts?.some((fact) => fact.factId === factId));
  if (!matchRecord) return undefined;
  return saveSourceFacts(matchRecord.matchId, (matchRecord.sourceFacts ?? []).map((fact) => fact.factId === factId ? { ...fact, ...updates } : fact));
}

export function markFactAsReviewed(matchId: string, factId: string) {
  const record = getMatchById(matchId);
  if (!record) return undefined;
  return saveSourceFacts(matchId, (record.sourceFacts ?? []).map((fact) => fact.factId === factId ? { ...fact, requiresHumanReview: false } : fact));
}

export const onlineResearchService = {
  fetchOnlineResearchSnapshot,
  getFactsByCategory(matchId: string, category: SourceFact["category"]) {
    return getSourceFacts(matchId).filter((fact) => fact.category === category);
  },
  getFactsNeedingReview(matchId: string) {
    return getSourceFacts(matchId).filter((fact) => fact.requiresHumanReview);
  },
  getHighConfidenceFacts(matchId: string) {
    return getSourceFacts(matchId).filter((fact) => fact.confidence === "high");
  },
  getOrCreateOnlineResearchSnapshot,
  getSourceFacts,
  markFactAsReviewed,
  refreshSources(matchRecord: MatchRecord) {
    return fetchOnlineResearchSnapshot(matchRecord);
  },
  saveSourceFacts,
  updateSourceFact,
};
