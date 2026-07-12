"use client";

import { useMemo, useState } from "react";
import {
  createFinalMatchId,
  createPreviewMatchId,
  generateMatchRecordWithLiveContext,
  saveMatchRecord,
  type MatchRecord,
  type MatchUserInput,
  type SourceMap,
} from "@/lib/masterWorkflow";
import { formatTeamName } from "@/lib/formatting";
import { runMatchIntelligenceEngine } from "@/lib/services/matchIntelligenceService";

const requiredFields: Array<keyof MatchUserInput> = [
  "tournament",
  "round",
  "matchDate",
  "kickoffTime",
  "teamA",
  "teamB",
  "venue",
  "targetGeo",
];

export function validateMatchIntakeForm(formData: MatchUserInput) {
  return requiredFields.filter((field) => {
    const value = formData[field];
    return typeof value === "string" && value.trim().length === 0;
  });
}

export function saveGeneratedMatchRecordDraft(record: MatchRecord) {
  window.localStorage.setItem(`betkulture.matchday-os.generated-draft.${record.previewMatchId ?? record.matchId}`, JSON.stringify(record));
  return record;
}

export function saveFinalMatchRecord(record: MatchRecord) {
  return saveMatchRecord(record);
}

export function useMatchEnrichment() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sourceMap, setSourceMap] = useState<SourceMap>();

  return useMemo(() => ({
    createFinalMatchId,
    createPreviewMatchId,
    error,
    formatTeamName,
    generateMatchRecord(formData: MatchUserInput) {
      const missing = validateMatchIntakeForm(formData);
      if (missing.length > 0) {
        setError(`Complete required fields: ${missing.join(", ")}`);
        return undefined;
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = runMatchIntelligenceEngine(formData);
        setSourceMap(result.enrichment.sourceMap);
        return result;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Match enrichment failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    generateMatchRecordEnrichment: generateMatchRecordWithLiveContext,
    isLoading,
    saveFinalMatchRecord,
    saveGeneratedMatchRecordDraft,
    sourceMap,
    validateMatchIntakeForm,
  }), [error, isLoading, sourceMap]);
}
