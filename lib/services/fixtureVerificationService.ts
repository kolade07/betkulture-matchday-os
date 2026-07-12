import type { LiveDataBundle, MatchRecord } from "@/lib/masterWorkflow";

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function compareLiveDataWithMatchRecord(matchRecord: MatchRecord, liveDataBundle: LiveDataBundle) {
  const comparisons = [
    ["fixture", matchRecord.aiEnrichment.fixture, liveDataBundle.fixture],
    ["competition", matchRecord.userInput.tournament, liveDataBundle.competition],
    ["round", matchRecord.userInput.round, liveDataBundle.round],
    ["kickoffTime", matchRecord.userInput.kickoffTime, liveDataBundle.liveData.kickoffTime],
    ["venue", matchRecord.userInput.venue, liveDataBundle.liveData.venue],
  ] as const;

  return comparisons.flatMap(([field, matchRecordValue, liveSourceValue]) => {
    if (!liveSourceValue || normalize(matchRecordValue) === normalize(liveSourceValue)) return [];
    return [{
      field,
      liveSourceValue,
      matchRecordValue,
      recommendedAction: "mark_for_review" as const,
    }];
  });
}

export function detectFactualConflicts(matchRecord: MatchRecord, liveDataBundle: LiveDataBundle) {
  return compareLiveDataWithMatchRecord(matchRecord, liveDataBundle);
}

export const fixtureVerificationService = {
  compareLiveDataWithMatchRecord,
  detectFactualConflicts,
};
