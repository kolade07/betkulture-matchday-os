import "server-only";

import type {
  EvidenceSnapshot,
  ExtractedFact,
  ExtractedSourceFacts,
  LiveDataBundle,
  LiveSource,
  MatchRecord,
  ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { sourceConflictService } from "@/lib/services/sourceConflictService";

function now() {
  return new Date().toISOString();
}

function externalSources(sources: LiveSource[]) {
  return sources.filter((source) => !["internal", "user_provided"].includes(source.sourceType));
}

function externalFacts(facts: ExtractedFact[], sources: LiveSource[]) {
  const externalSourceIds = new Set(externalSources(sources).map((source) => source.sourceId));
  return facts.filter((fact) => externalSourceIds.has(fact.sourceId));
}

function unique(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function strongest(facts: ExtractedSourceFacts[]) {
  return [...facts].sort((a, b) => b.factsConfidence - a.factsConfidence)[0];
}

function statusFor(bundle: LiveDataBundle, extractedFactItems: ExtractedFact[]) {
  const external = externalSources(bundle.sources);
  if (bundle.conflicts.length) return "blocked" as const;
  if (!bundle.sources.length) return "empty" as const;
  if (!external.length) return "draft_only" as const;
  if (!externalFacts(extractedFactItems, bundle.sources).length) return "draft_only" as const;
  const importantFacts = [
    bundle.liveData.kickoffTime,
    bundle.liveData.venue,
    bundle.competition,
    bundle.round,
  ].filter(Boolean);
  if (importantFacts.length >= 4 && externalFacts(extractedFactItems, bundle.sources).some((fact) => fact.confidence >= 65)) return "verified" as const;
  return "source_grounded" as const;
}

function shepherdSummary(shepherdData?: ShepherdInterpretationRecord): EvidenceSnapshot["shepherdSummary"] {
  return {
    interpretation: shepherdData?.matchSummary?.articleUse ?? shepherdData?.summary.articleUseNotes.join(" ") ?? "",
    marketView: shepherdData?.matchSummary?.highestMarketView ?? "",
    modelView: shepherdData?.summary.strongestSignal ?? "",
    strongestSignal: shepherdData?.matchSummary?.strongestSignal ?? shepherdData?.summary.strongestSignal ?? "",
    valueGap: shepherdData?.matchSummary?.mainValueGap ?? "",
  };
}

export function buildEvidenceSnapshot(
  matchId: string,
  extractedFacts: ExtractedSourceFacts[],
  bundle: LiveDataBundle,
  matchRecord: MatchRecord,
): EvidenceSnapshot {
  const best = strongest(extractedFacts);
  const extractedFactItems = Array.from(new Map(extractedFacts.flatMap((item) => item.facts).map((item) => [`${item.field}:${item.sourceId}:${item.value}`, item])).values());
  const allConflicts = unique([
    ...sourceConflictService.compareFactsAcrossSources(extractedFacts),
    ...bundle.conflicts.map((conflict) => `${conflict.field}: ${conflict.matchRecordValue} vs ${conflict.liveSourceValue}`),
  ]);
  const sourceConflicts = [
    ...bundle.conflicts,
    ...sourceConflictService.detectSourceConflicts(matchRecord, extractedFacts),
  ];
  const status = sourceConflicts.length ? "blocked" : statusFor({ ...bundle, conflicts: sourceConflicts }, extractedFactItems);
  const missingFacts = unique([
    ...bundle.missingFacts,
    ...(best?.teamNews.length || bundle.liveData.teamNews.length ? [] : ["Fresh team news"]),
    ...(externalSources(bundle.sources).length ? [] : ["External source evidence"]),
    ...(externalFacts(extractedFactItems, bundle.sources).length ? [] : ["Extracted facts from external sources"]),
    ...allConflicts.map((item) => `Resolve source conflict: ${item}`),
  ]);

  return {
    approvedByUser: false,
    canGenerateDraftOnlyOutput: true,
    canGeneratePublishableOutput: ["source_grounded", "verified"].includes(status) && !sourceConflicts.length && missingFacts.every((fact) => !/external source evidence|resolve source conflict/i.test(fact)),
    evidenceId: `evidence-${matchId}-${Date.now()}`,
    extractedFacts: extractedFactItems,
    fixture: bundle.fixture,
    lastRefreshedAt: now(),
    matchId,
    missingFacts,
    shepherdSummary: shepherdSummary(matchRecord.shepherdData),
    sourceConflicts,
    sourceSummaries: unique([
      ...(best?.sourceSummary ? [best.sourceSummary] : []),
      ...bundle.sources.map((source) => source.notes).slice(0, 8),
    ]),
    sources: bundle.sources,
    status,
    teamContext: {
      teamA: {
        availabilityNotes: unique([...(best?.teamNews ?? []), ...(best?.injuries ?? []), ...(best?.suspensions ?? [])]),
        confirmedNotes: unique([best?.fixture ?? "", best?.competition ?? ""]),
        formNotes: best?.recentForm ?? [],
        name: matchRecord.userInput.teamA,
        sourceBackedAngles: unique([...(best?.tacticalNotes ?? []), matchRecord.aiEnrichment.keyBattle]),
        uncertainNotes: missingFacts,
      },
      teamB: {
        availabilityNotes: unique([...(best?.teamNews ?? []), ...(best?.injuries ?? []), ...(best?.suspensions ?? [])]),
        confirmedNotes: unique([best?.fixture ?? "", best?.competition ?? ""]),
        formNotes: best?.recentForm ?? [],
        name: matchRecord.userInput.teamB,
        sourceBackedAngles: unique([...(best?.tacticalNotes ?? []), matchRecord.aiEnrichment.whatCouldChangeTheRead]),
        uncertainNotes: missingFacts,
      },
    },
    verifiedFacts: {
      competition: best?.competition || bundle.competition,
      date: best?.date || matchRecord.userInput.matchDate,
      kickoffTime: best?.kickoffTime || bundle.liveData.kickoffTime,
      round: best?.round || bundle.round,
      teamA: matchRecord.userInput.teamA,
      teamB: matchRecord.userInput.teamB,
      venue: best?.venue || bundle.liveData.venue,
    },
  };
}

export function buildEvidenceSnapshotFromBundle(bundle: LiveDataBundle, matchRecord: MatchRecord, extractedFacts: ExtractedSourceFacts[] = []) {
  return buildEvidenceSnapshot(matchRecord.matchId, extractedFacts, bundle, matchRecord);
}

export const evidenceSnapshotService = {
  buildEvidenceSnapshot,
  buildEvidenceSnapshotFromBundle,
};
