import {
  type MatchRecord,
  type SourceFact,
} from "@/lib/masterWorkflow";
import { confidenceFromTier, scoreSourceReliability } from "@/lib/services/sourceReliabilityScorer";
import { dedupeSourceFacts } from "@/lib/services/sourceDeduplicationService";
import type { SourceFetchResult } from "@/lib/services/sourceFetchService";

function now() {
  return new Date().toISOString();
}

function createFact(
  matchRecord: MatchRecord,
  category: SourceFact["category"],
  fact: string,
  source: SourceFetchResult,
  extra: Partial<SourceFact> = {},
): SourceFact {
  const sourceTier = scoreSourceReliability(source.sourceUrl, source.sourceName);
  return {
    category,
    confidence: confidenceFromTier(sourceTier),
    fact,
    factId: `fact-${matchRecord.matchId}-${category}-${Math.random().toString(36).slice(2, 9)}`,
    matchId: matchRecord.matchId,
    requiresHumanReview: sourceTier > 2,
    retrievedAt: now(),
    sourceName: source.sourceName,
    sourceTier,
    sourceUrl: source.sourceUrl,
    usedInOutputs: [],
    ...extra,
  };
}

export function extractSourceFacts(matchRecord: MatchRecord, sources: SourceFetchResult[]) {
  const intakeSource = sources[0];
  const shepherdSource = sources[1] ?? intakeSource;
  const facts: SourceFact[] = [
    createFact(matchRecord, "competition", `Competition: ${matchRecord.userInput.tournament}.`, intakeSource),
    createFact(matchRecord, "round", `Round: ${matchRecord.userInput.round}.`, intakeSource),
    createFact(matchRecord, "kickoff", `Kickoff listed as ${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime}.`, intakeSource),
    createFact(matchRecord, "venue", `Venue listed as ${matchRecord.userInput.venue}.`, intakeSource),
    createFact(matchRecord, "local_relevance", matchRecord.aiEnrichment.africanNigerianRelevance, intakeSource),
    createFact(matchRecord, "tactical_context", matchRecord.aiEnrichment.keyBattle, intakeSource),
    createFact(matchRecord, "team_news", "Team news must be checked close to publication; no unverified injuries should be stated as fact.", intakeSource, { confidence: "low", requiresHumanReview: true }),
    createFact(matchRecord, "tactical_context", shepherdSource.text, shepherdSource),
  ];

  sources.slice(2).forEach((source, index) => {
    facts.push(createFact(matchRecord, index % 2 === 0 ? "form" : "player_context", source.text, source));
  });

  return dedupeSourceFacts(facts);
}

export const sourceFactExtractor = {
  extractSourceFacts,
};
