import "server-only";

import type { ExtractedSourceFacts, LiveDataConflict, MatchRecord } from "@/lib/masterWorkflow";

function normalized(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function conflict(field: string, matchRecordValue: string, liveSourceValue: string): LiveDataConflict[] {
  if (!matchRecordValue || !liveSourceValue || normalized(matchRecordValue) === normalized(liveSourceValue)) return [];
  return [{ field, liveSourceValue, matchRecordValue, recommendedAction: "mark_for_review" }];
}

export function compareFactsAcrossSources(facts: ExtractedSourceFacts[]) {
  const fields = ["date", "kickoffTime", "venue", "competition", "round", "finalScore"] as const;
  return fields.flatMap((field) => {
    const values = Array.from(new Set(facts.map((fact) => fact[field]).filter(Boolean).map(normalized)));
    return values.length > 1 ? [`Conflicting ${field}: ${values.join(" vs ")}`] : [];
  });
}

export function detectSourceConflicts(matchRecord: MatchRecord, facts: ExtractedSourceFacts[]) {
  const strongest = facts.sort((a, b) => b.factsConfidence - a.factsConfidence)[0];
  if (!strongest) return [];
  return [
    ...conflict("competition", matchRecord.userInput.tournament, strongest.competition),
    ...conflict("round", matchRecord.userInput.round, strongest.round),
    ...conflict("kickoffTime", matchRecord.userInput.kickoffTime, strongest.kickoffTime),
    ...conflict("venue", matchRecord.userInput.venue, strongest.venue),
  ];
}

export const sourceConflictService = {
  compareFactsAcrossSources,
  detectSourceConflicts,
};
